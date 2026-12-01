import { hasZodFastifySchemaValidationErrors, ResponseSerializationError } from "@fastify/type-provider-zod";
import type { FastifyError, FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import { ApiError } from "../lib/api-error.js";

interface ErrorBody {
  code: string;
  message: string;
}

const INVALID: Record<string, string> = {
  querystring: "INVALID_QUERY",
  body: "INVALID_BODY",
  params: "INVALID_PARAMS",
  headers: "INVALID_HEADERS",
};

function statusOf(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("statusCode" in error)) return undefined;
  return typeof error.statusCode === "number" ? error.statusCode : undefined;
}

const errorHandling: FastifyPluginAsync = async (app) => {
  app.setErrorHandler((error: unknown, request, reply) => {
    if (error instanceof ApiError) {
      return reply.status(error.status).send({ code: error.code, message: error.message } satisfies ErrorBody);
    }

    if (hasZodFastifySchemaValidationErrors(error)) {
      const where = error.validationContext ?? "body";
      const first = error.validation[0];
      const path = first?.instancePath.slice(1).replaceAll("/", ".") ?? "";
      const message = first?.message ?? "is not valid";
      return reply.status(400).send({
        code: INVALID[where] ?? "INVALID_BODY",
        message: path ? `${path}: ${message}` : message,
      } satisfies ErrorBody);
    }

    const status = statusOf(error);
    if (status !== undefined && status >= 400 && status < 500) {
      const { code, message } = error as FastifyError;
      return reply.status(status).send({ code: code || "BAD_REQUEST", message } satisfies ErrorBody);
    }

    if (error instanceof ResponseSerializationError) {
      request.log.error(
        { code: error.code, name: error.name },
        `${error.method} ${error.url}: the reply doesn't match its schema`,
      );
    } else {
      request.log.error({ err: error }, `${request.method} ${request.url}: unhandled error`);
    }
    if (status === 503) {
      return reply.status(503).send({
        code: "UNAVAILABLE",
        message: "A service prm relies on is not answering. Try again later.",
      } satisfies ErrorBody);
    }
    return reply
      .status(500)
      .send({ code: "INTERNAL", message: "Something went wrong on the server." } satisfies ErrorBody);
  });

  app.setNotFoundHandler((request, reply) =>
    reply
      .status(404)
      .send({ code: "NOT_FOUND", message: `Route ${request.method}:${request.url} not found` } satisfies ErrorBody),
  );
};

export const errors = fp(errorHandling, { name: "errors" });

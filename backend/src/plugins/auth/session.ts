import type { FastifyRequest } from "fastify";

export function subjectOf(req: FastifyRequest): string {
  if (!req.auth) throw new Error("Route reached without a session: it must not be on the public allowlist");
  return req.auth.user.id;
}

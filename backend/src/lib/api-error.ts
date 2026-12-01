import { z } from "zod";

export const ERROR_STATUS = {
  UNKNOWN_ADAPTER: 400,
  UNKNOWN_CITY: 400,
  PLACE_NOT_IN_CITY: 400,
  PIN_OUTSIDE_CITY: 400,
  ADAPTER_NOT_ALLOWED: 403,
  SOURCE_NOT_FOUND: 404,
  STAGED_NOT_FOUND: 404,
  SOURCE_DISABLED: 409,
  SOURCE_NOT_REGISTERED: 409,
  NOT_RESOLVABLE: 409,
  SYNC_IN_PROGRESS: 409,
  OVERPASS_TIMEOUT: 504,
} as const satisfies Record<string, number>;

export type ErrorCode = keyof typeof ERROR_STATUS;

export class ApiError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }

  get status(): number {
    return ERROR_STATUS[this.code];
  }
}

export const errorBodySchema = z.object({ code: z.string(), message: z.string() });

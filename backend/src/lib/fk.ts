export function isForeignKeyViolation(error: unknown): boolean {
  for (let e = error as { code?: unknown; cause?: unknown } | undefined, depth = 0; e && depth < 5; depth++) {
    if (e.code === "SQLITE_CONSTRAINT_FOREIGNKEY") return true;
    e = e.cause as typeof e;
  }
  return false;
}

// Typed guard failures. Guards stay pure (they throw these) so they can be unit
// tested without Next's redirect/notFound. Page-level code maps them to HTTP
// behaviour in src/lib/auth/guard-page.ts.
export type GuardErrorCode =
  | "unauthenticated" // no signed-in user
  | "not_found" // academy slug does not exist
  | "academy_suspended" // academy exists but is suspended
  | "forbidden" // authenticated but not a member / not owner / not platform admin
  | "forbidden_role"; // member, but wrong role

export class GuardError extends Error {
  code: GuardErrorCode;
  constructor(code: GuardErrorCode, message?: string) {
    super(message ?? code);
    this.name = "GuardError";
    this.code = code;
  }
}

export function isGuardError(err: unknown): err is GuardError {
  return err instanceof GuardError;
}

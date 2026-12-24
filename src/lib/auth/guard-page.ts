import "server-only";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { isGuardError } from "@/lib/auth/errors";

// Runs a guard inside a Server Component / page and maps GuardError to HTTP
// behaviour. Unauthenticated -> /login. Everything else -> 404 (we do not reveal
// whether an academy exists or whether the caller merely lacks the right role).
export async function guardPage<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (err) {
    if (isGuardError(err)) {
      if (err.code === "unauthenticated") redirect("/login");
      notFound();
    }
    throw err;
  }
}

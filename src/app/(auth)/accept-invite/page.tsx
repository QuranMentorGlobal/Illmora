import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { AcceptForm } from "./accept-form";

export const dynamic = "force-dynamic";

// Server component. The invited user must be signed in as the invited email
// before accepting (the acceptInviteAction + DB function enforce the match).
export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const user = await getSessionUser();

  if (!token) {
    return (
      <>
        <h1 className="mb-4 font-display text-2xl text-green-900">Invitation</h1>
        <p className="text-sm text-muted">This invite link is missing its token.</p>
      </>
    );
  }

  if (!user) {
    const next = `/accept-invite?token=${encodeURIComponent(token)}`;
    return (
      <>
        <h1 className="mb-4 font-display text-2xl text-green-900">Accept your invitation</h1>
        <p className="mb-4 text-sm text-muted">
          Sign in with the email this invite was sent to, then open the link again.
        </p>
        <div className="flex gap-3 text-sm">
          <Link
            href={`/login?next=${encodeURIComponent(next)}`}
            className="rounded-lg bg-green-900 px-3 py-2 font-medium text-cream hover:bg-green-800"
          >
            Sign in
          </Link>
          <Link
            href={`/signup?next=${encodeURIComponent(next)}`}
            className="rounded-lg border border-line px-3 py-2 font-medium text-green-900 hover:bg-green-50"
          >
            Create account
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className="mb-4 font-display text-2xl text-green-900">Accept your invitation</h1>
      <p className="mb-4 text-sm text-muted">
        Signed in as <span className="font-medium text-ink">{user.email}</span>. Accepting adds
        this academy to your account.
      </p>
      <AcceptForm token={token} />
    </>
  );
}

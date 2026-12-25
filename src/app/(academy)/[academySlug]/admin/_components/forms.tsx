"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  inviteMemberAction,
  setMemberRoleAction,
  setMemberStatusAction,
  cancelInviteAction,
  type AdminActionState,
} from "../actions";

const initial: AdminActionState = { ok: false };

type Role = "academy_admin" | "teacher" | "student";
type Status = "active" | "disabled";

const ROLE_LABELS: Record<Role, string> = {
  academy_admin: "Admin",
  teacher: "Teacher",
  student: "Student",
};

function Submit({
  children,
  variant = "primary",
}: {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
}) {
  const { pending } = useFormStatus();
  const cls =
    variant === "primary"
      ? "bg-green-900 px-5 py-2.5 font-semibold text-cream hover:bg-green-800"
      : "border border-line px-3 py-1.5 font-medium text-ink hover:bg-ivory";
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-full text-sm transition disabled:opacity-60 ${cls}`}
    >
      {pending ? "Working…" : children}
    </button>
  );
}

function ErrorText({ state }: { state: AdminActionState }) {
  if (!state.error) return null;
  return (
    <span className="text-xs text-red-700" role="alert">
      {state.error}
    </span>
  );
}

export function InviteForm({ slug }: { slug: string }) {
  const [state, action] = useActionState(inviteMemberAction, initial);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input
          name="email"
          type="email"
          required
          placeholder="person@example.com"
          aria-label="Email"
          className="w-full rounded-xl border border-line bg-white px-3 py-2 text-ink outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
        />
        <select
          name="role"
          defaultValue="student"
          aria-label="Role"
          className="rounded-xl border border-line bg-white px-3 py-2 text-ink outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
        >
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
          <option value="academy_admin">Admin</option>
        </select>
        <input type="hidden" name="slug" value={slug} />
        <Submit>Invite</Submit>
      </div>
      {state.error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.ok && state.message ? (
        <div className="space-y-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800" role="status">
          <p>{state.message}</p>
          {state.inviteLink ? (
            <input
              readOnly
              value={state.inviteLink}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded border border-green-100 bg-white px-2 py-1 font-mono text-xs text-ink"
            />
          ) : null}
        </div>
      ) : null}
    </form>
  );
}

export function MemberRoleForm({
  slug,
  membershipId,
  role,
}: {
  slug: string;
  membershipId: string;
  role: Role;
}) {
  const [state, action] = useActionState(setMemberRoleAction, initial);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="membershipId" value={membershipId} />
      <select
        name="role"
        defaultValue={role}
        aria-label="Role"
        className="rounded-xl border border-line bg-white px-2 py-1.5 text-sm text-ink outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
      >
        {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
          <option key={r} value={r}>
            {ROLE_LABELS[r]}
          </option>
        ))}
      </select>
      <Submit variant="ghost">Save</Submit>
      <ErrorText state={state} />
    </form>
  );
}

export function MemberStatusForm({
  slug,
  membershipId,
  status,
}: {
  slug: string;
  membershipId: string;
  status: Status | "invited";
}) {
  const [state, action] = useActionState(setMemberStatusAction, initial);
  // Toggle between active and disabled. An "invited" member can be set active.
  const next: Status = status === "active" ? "disabled" : "active";
  const label = status === "active" ? "Disable" : "Activate";
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="membershipId" value={membershipId} />
      <input type="hidden" name="status" value={next} />
      <Submit variant="ghost">{label}</Submit>
      <ErrorText state={state} />
    </form>
  );
}

export function CancelInviteForm({
  slug,
  inviteId,
}: {
  slug: string;
  inviteId: string;
}) {
  const [state, action] = useActionState(cancelInviteAction, initial);
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="inviteId" value={inviteId} />
      <Submit variant="ghost">Cancel</Submit>
      <ErrorText state={state} />
    </form>
  );
}

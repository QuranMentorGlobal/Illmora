"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  createAcademyAction,
  setAcademyStatusAction,
  type ActionState,
} from "../actions";

const initial: ActionState = { ok: false };

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-green-900 px-3 py-2 text-sm font-medium text-cream transition hover:bg-green-800 disabled:opacity-60"
    >
      {pending ? "Working…" : children}
    </button>
  );
}

function Notice({ state }: { state: ActionState }) {
  if (state.error) {
    return (
      <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
        {state.error}
      </p>
    );
  }
  if (state.ok && state.message) {
    return (
      <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800" role="status">
        {state.message}
      </p>
    );
  }
  return null;
}

export function CreateAcademyForm() {
  const [state, action] = useActionState(createAcademyAction, initial);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-ink">Name</span>
          <input
            name="name"
            required
            placeholder="Al-Noor Academy"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-ink outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-ink">Slug</span>
          <input
            name="slug"
            required
            placeholder="al-noor"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-ink outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-ink">Timezone</span>
          <input
            name="timezone"
            defaultValue="UTC"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-ink outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
        </label>
      </div>
      <Notice state={state} />
      <Submit>Create academy</Submit>
    </form>
  );
}

export function AcademyStatusForm({
  academyId,
  status,
}: {
  academyId: string;
  status: "active" | "suspended";
}) {
  const [state, action] = useActionState(setAcademyStatusAction, initial);
  const next = status === "active" ? "suspended" : "active";
  const label = status === "active" ? "Suspend" : "Activate";
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="academyId" value={academyId} />
      <input type="hidden" name="status" value={next} />
      <input
        name="reason"
        required
        placeholder="Reason"
        aria-label="Reason"
        className="w-40 rounded-lg border border-line bg-white px-2 py-1.5 text-sm text-ink outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
      />
      <Submit>{label}</Submit>
      {state.error ? (
        <span className="text-xs text-red-700" role="alert">
          {state.error}
        </span>
      ) : null}
    </form>
  );
}

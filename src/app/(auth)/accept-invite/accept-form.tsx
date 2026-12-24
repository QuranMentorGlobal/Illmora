"use client";
import { useActionState } from "react";
import { acceptInviteAction, type AcceptState } from "./actions";
import { FormError, SubmitButton } from "../_components/ui";

const initial: AcceptState = { ok: false };

export function AcceptForm({ token }: { token: string }) {
  const [state, action] = useActionState(acceptInviteAction, initial);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <FormError message={state.error} />
      <SubmitButton>Accept invitation</SubmitButton>
    </form>
  );
}

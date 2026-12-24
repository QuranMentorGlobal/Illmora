"use client";
import { useActionState } from "react";
import { updatePasswordAction, type ActionState } from "../actions";
import { Field, FormError, SubmitButton } from "../_components/ui";

const initial: ActionState = { ok: false };

export default function UpdatePasswordPage() {
  const [state, action] = useActionState(updatePasswordAction, initial);
  return (
    <>
      <h1 className="mb-6 font-display text-2xl text-green-900">Choose a new password</h1>
      <form action={action} className="space-y-4">
        <Field label="New password" name="password" type="password" autoComplete="new-password" />
        <FormError message={state.error} />
        <SubmitButton>Update password</SubmitButton>
      </form>
    </>
  );
}

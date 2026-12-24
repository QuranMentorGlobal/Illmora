"use client";
import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordResetAction, type ActionState } from "../actions";
import { Field, FormNotice, SubmitButton } from "../_components/ui";

const initial: ActionState = { ok: false };

export default function ResetPasswordPage() {
  const [state, action] = useActionState(requestPasswordResetAction, initial);
  return (
    <>
      <h1 className="mb-6 font-display text-2xl text-green-900">Reset your password</h1>
      {state.ok ? (
        <FormNotice message="If that email has an account, a reset link is on its way." />
      ) : (
        <form action={action} className="space-y-4">
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <SubmitButton>Send reset link</SubmitButton>
        </form>
      )}
      <div className="mt-4 text-sm text-muted">
        <Link href="/login" className="hover:text-green-800">
          Back to sign in
        </Link>
      </div>
    </>
  );
}

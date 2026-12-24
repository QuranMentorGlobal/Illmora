"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signUpAction, type ActionState } from "../actions";
import { Field, FormError, FormNotice, SubmitButton } from "../_components/ui";

const initial: ActionState = { ok: false };

export default function SignupPage() {
  const [state, action] = useActionState(signUpAction, initial);
  return (
    <>
      <h1 className="mb-6 font-display text-2xl text-green-900">Create your account</h1>
      {state.ok ? (
        <FormNotice message="Check your email to verify your address, then sign in." />
      ) : (
        <form action={action} className="space-y-4">
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field label="Password" name="password" type="password" autoComplete="new-password" />
          <FormError message={state.error} />
          <SubmitButton>Create account</SubmitButton>
        </form>
      )}
      <div className="mt-4 text-sm text-muted">
        <Link href="/login" className="hover:text-green-800">
          Already have an account? Sign in
        </Link>
      </div>
    </>
  );
}

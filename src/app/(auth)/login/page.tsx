"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signInAction, type ActionState } from "../actions";
import { Field, FormError, SubmitButton } from "../_components/ui";

const initial: ActionState = { ok: false };

export default function LoginPage() {
  const [state, action] = useActionState(signInAction, initial);
  return (
    <>
      <h1 className="font-display text-2xl text-green-900">Welcome back</h1>
      <p className="mb-6 mt-1 text-sm text-muted">Sign in to your account.</p>
      <form action={action} className="space-y-4">
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
        <FormError message={state.error} />
        <SubmitButton>Sign in</SubmitButton>
      </form>
      <div className="mt-4 flex justify-between text-sm text-muted">
        <Link href="/reset-password" className="hover:text-green-800">
          Forgot password?
        </Link>
        <Link href="/signup" className="hover:text-green-800">
          Create account
        </Link>
      </div>
    </>
  );
}

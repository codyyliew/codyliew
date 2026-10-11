"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { type AuthMode } from "@/lib/authApi";
import { resolveRedirect } from "@/lib/resolveRedirect";
import { useAuthSubmit } from "@/lib/useAuthSubmit";

const COPY = {
  login: {
    title: "Sign in",
    passwordAutoComplete: "current-password",
    switchPrompt: "No account yet?",
    switchLabel: "Sign up",
    switchHref: "/signup",
  },
  signup: {
    title: "Create account",
    passwordAutoComplete: "new-password",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/login",
  },
} as const;

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const next = useSearchParams().get("next");
  const redirectTo = resolveRedirect(next);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { errorMessage, isSubmitting, submit } = useAuthSubmit(mode, redirectTo);
  const copy = COPY[mode];
  const switchHref =
    next === null ? copy.switchHref : `${copy.switchHref}?next=${encodeURIComponent(next)}`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(email, password);
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h1>{copy.title}</h1>
      <label>
        Email
        <input type="email" autoComplete="email" required value={email}
          onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label>
        Password
        <input type="password" autoComplete={copy.passwordAutoComplete} required
          minLength={mode === "signup" ? 8 : 1} maxLength={128} value={password}
          onChange={(event) => setPassword(event.target.value)} />
      </label>
      {errorMessage && <p role="alert" className="auth-error">{errorMessage}</p>}
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Please wait…" : copy.title}</button>
      <p>{copy.switchPrompt} <Link href={switchHref}>{copy.switchLabel}</Link></p>
    </form>
  );
}

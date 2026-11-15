"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buildGoogleLoginUrl, type AuthMode } from "@/lib/authApi";
import { resolveRedirect } from "@/lib/resolveRedirect";
import { useAuthSubmit } from "@/lib/useAuthSubmit";

const COPY = {
  login: {
    kicker: "Welcome back",
    subtitle: "Sign in to your account to continue.",
    title: "Sign in",
    passwordAutoComplete: "current-password",
    switchPrompt: "No account yet?",
    switchLabel: "Sign up",
    switchHref: "/signup",
  },
  signup: {
    kicker: "Get started",
    subtitle: "Create an account to use the apps.",
    title: "Create account",
    passwordAutoComplete: "new-password",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/login",
  },
} as const;

const GOOGLE_ERROR_MESSAGE = "Google sign-in failed. Try again or use your email and password.";

type AuthFieldProps = {
  label: string;
  type: "email" | "password";
  autoComplete: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  minLength?: number;
};

function AuthField({ label, onChange, ...input }: AuthFieldProps) {
  return (
    <label className="auth-field">
      {label}
      <input required maxLength={128} {...input} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function GoogleLoginLink({ redirectTo }: { redirectTo: string }) {
  return (
    <a className="auth-submit auth-submit-outline auth-provider" href={buildGoogleLoginUrl(redirectTo)}>
      Continue with Google
    </a>
  );
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const redirectTo = resolveRedirect(next);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { errorMessage, isSubmitting, submit } = useAuthSubmit(mode, redirectTo);
  const shownError =
    errorMessage ?? (searchParams.get("error") === "google" ? GOOGLE_ERROR_MESSAGE : null);
  const copy = COPY[mode];
  const switchHref =
    next === null ? copy.switchHref : `${copy.switchHref}?next=${encodeURIComponent(next)}`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(email, password);
  }

  return (
    <form className="auth-card" onSubmit={handleSubmit}>
      <header className="auth-header">
        <p className="auth-kicker">{copy.kicker}</p>
        <h1>{copy.title}</h1>
        <p className="auth-subtitle">{copy.subtitle}</p>
      </header>
      <AuthField label="Email" type="email" autoComplete="email" placeholder="you@example.com"
        value={email} onChange={setEmail} />
      <AuthField label="Password" type="password" autoComplete={copy.passwordAutoComplete}
        placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
        minLength={mode === "signup" ? 8 : 1} value={password} onChange={setPassword} />
      {shownError && <p role="alert" className="auth-error">{shownError}</p>}
      <button type="submit" className="auth-submit" disabled={isSubmitting}>
        {isSubmitting ? "Please wait…" : copy.title}
      </button>
      <GoogleLoginLink redirectTo={redirectTo} />
      <p className="auth-switch">
        {copy.switchPrompt} <Link href={switchHref}>{copy.switchLabel}</Link>
      </p>
    </form>
  );
}

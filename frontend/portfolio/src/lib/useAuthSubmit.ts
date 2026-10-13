"use client";

import { useState } from "react";
import { submitAuth, type AuthMode } from "@/lib/authApi";

export function useAuthSubmit(mode: AuthMode, redirectTo: string) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(email: string, password: string) {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await submitAuth(mode, email, password);
      window.location.assign(redirectTo);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Request failed. Try again.");
      setIsSubmitting(false);
    }
  }

  return { errorMessage, isSubmitting, submit };
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchCurrentUser, signOut, type AuthUser } from "@/lib/authApi";

export default function AccountPanel() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    fetchCurrentUser()
      .catch(() => null)
      .then((currentUser) => {
        if (currentUser) {
          setUser(currentUser);
        } else {
          router.replace("/login");
        }
      });
  }, [router]);

  async function handleSignOut() {
    await signOut();
    window.location.href = "/login";
  }

  if (!user) {
    return null;
  }
  return (
    <section className="auth-card">
      <header className="auth-header">
        <p className="auth-kicker">Account</p>
        <h1>Signed in</h1>
        <p className="auth-subtitle">{user.email}</p>
      </header>
      <button type="button" className="auth-submit auth-submit-outline" onClick={handleSignOut}>
        Sign out
      </button>
    </section>
  );
}

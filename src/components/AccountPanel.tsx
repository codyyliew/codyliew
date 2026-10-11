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
    router.replace("/login");
  }

  if (!user) {
    return null;
  }
  return (
    <section className="auth-form">
      <h1>Signed in</h1>
      <p>{user.email}</p>
      <button type="button" onClick={handleSignOut}>Sign out</button>
    </section>
  );
}

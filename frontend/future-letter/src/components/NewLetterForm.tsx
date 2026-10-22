"use client";

import { useRouter } from "next/navigation";
import ComposeForm from "./ComposeForm";

export default function NewLetterForm() {
  const router = useRouter();
  return <ComposeForm onSaved={() => router.push("/history")} />;
}

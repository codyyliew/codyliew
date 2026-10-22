import type { Metadata } from "next";
import Link from "next/link";
import HistoryList from "@/components/HistoryList";

export const metadata: Metadata = { title: "Your letters" };

export default function HistoryPage() {
  return (
    <main>
      <div className="row spread">
        <h1>Your letters</h1>
        <Link href="/" className="link">+ New letter</Link>
      </div>
      <HistoryList />
    </main>
  );
}

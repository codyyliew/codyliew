import NewLetterForm from "@/components/NewLetterForm";

export default function Home() {
  return (
    <main>
      <h1>Write to the future</h1>
      <p className="hint">To someone else, or to yourself, later.</p>
      <NewLetterForm />
    </main>
  );
}

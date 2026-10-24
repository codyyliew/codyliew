import NewLetterForm from "@/components/NewLetterForm";

export default function Home() {
  return (
    <main>
      <h1>Write to the future</h1>
      <p className="lede">To someone else, or to yourself, later.</p>
      <div className="sheet">
        <NewLetterForm />
      </div>
    </main>
  );
}

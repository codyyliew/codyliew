import Image from "next/image";

export default function Home() {
  return (
    <main>
      <Image src="/logo.png" alt="Message in a bottle" width={96} height={96} priority />
      <h1>msg for the future</h1>
      <p>Coming soon.</p>
    </main>
  );
}

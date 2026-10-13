import { bucketList } from "@/lib/offTheClockData";

export default function OtcBucketList() {
  return (
    <section className="otc-section">
      <h2 className="otc-heading">Bucket list</h2>
      <ul className="otc-bucket">
        {bucketList.map((item) => (
          <li key={item.label} className={item.done ? "otc-bucket-done" : "otc-bucket-todo"}>
            <span className="otc-check" aria-hidden="true">{item.done ? "✓" : ""}</span>
            <span>{item.label}</span>
            <span className="otc-visually-hidden">{item.done ? "(done)" : "(not yet)"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

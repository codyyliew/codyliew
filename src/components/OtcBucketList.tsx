import { bucketList } from "@/lib/offTheClockData";

export default function OtcBucketList() {
  return (
    <section className="otc-section">
      <h2 className="otc-heading">Bucket list</h2>
      <ul className="otc-bucket">
        {bucketList.map((item) => (
          <li key={item.label}>
            <span className="otc-check" aria-hidden="true" />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

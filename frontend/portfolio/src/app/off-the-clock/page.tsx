import type { Metadata } from "next";
import OtcBucketList from "@/components/OtcBucketList";
import OtcHero from "@/components/OtcHero";
import OtcPlayground from "@/components/OtcPlayground";
import OtcOutdoors from "@/components/OtcOutdoors";
import OtcReading from "@/components/OtcReading";
import OtcSoloTrip from "@/components/OtcSoloTrip";
import OtcWorldMap from "@/components/OtcWorldMap";

export const metadata: Metadata = {
  title: "Off the clock | Cody Liew",
  description: "Summits, spreadsheets, and strong coffee.",
};

export default function OffTheClockPage() {
  return (
    <div className="otc">
      <OtcHero />
      <OtcPlayground />
      <OtcOutdoors />
      <OtcSoloTrip />
      <OtcWorldMap />
      <OtcReading />
      <OtcBucketList />
    </div>
  );
}

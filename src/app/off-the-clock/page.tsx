import type { Metadata } from "next";
import OtcBucketList from "@/components/OtcBucketList";
import OtcGallery from "@/components/OtcGallery";
import OtcHero from "@/components/OtcHero";
import OtcMindGames from "@/components/OtcMindGames";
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
      <OtcMindGames />
      <OtcBucketList />
      <OtcGallery />
    </div>
  );
}

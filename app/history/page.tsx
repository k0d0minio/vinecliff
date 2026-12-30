import type { Metadata } from "next";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import {
  HistoryHero,
  HistoryLede,
  HistoryTimeline,
  HistoryFigures,
  HistoryVineyards,
  HistoryToday,
  HistorySources,
} from "./sections";

export const metadata: Metadata = {
  title: "History of the Estate",
  description:
    "The history of Vine Cliff, in Brocton and Portland NY — home of Thomas Lake Harris and the Brotherhood of the New Life, with Laurence Oliphant and Kanaye Nagasawa, drawn from the Vine Cliff History Project.",
  alternates: { canonical: "/history" },
  openGraph: {
    type: "article",
    title: "History of the Estate · Vine Cliff",
    description:
      "The 2,000-acre community of Thomas Lake Harris and the Brotherhood of the New Life on the shores of Lake Erie, from the Vine Cliff History Project.",
  },
};

export default function HistoryPage() {
  return (
    <>
      <Nav />
      <main>
        <HistoryHero />
        <HistoryLede />
        <HistoryTimeline />
        <HistoryFigures />
        <HistoryVineyards />
        <HistoryToday />
        <HistorySources />
      </main>
      <Footer />
    </>
  );
}

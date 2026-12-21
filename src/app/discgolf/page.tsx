import type { Metadata } from "next";
import { Navigation } from "@/components/layout/navigation";
import { DiscGolfStats } from "@/components/discgolf/discgolf-stats";
import { getDiscGolfStats } from "@/lib/discgolf";

const title = "Disc Golf | Patrick Lehmann";
const description = "Patrick Lehmann's PDGA rating and disc golf tournament stats.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/discgolf/",
  },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/discgolf/",
    siteName: "Patrick Lehmann",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Patrick Lehmann - Disc Golf" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.png"],
  },
};

export default function DiscGolfPage() {
  return (
    <>
      <Navigation />
      <main className="pt-16 sm:pt-20">
        <DiscGolfStats {...getDiscGolfStats()} />
      </main>
    </>
  );
}

import type { Metadata } from "next";
import { Navigation } from "@/components/layout/navigation";
import { Synth } from "@/components/synth/synth";

const title = "Synth | Patrick Lehmann";
const description = "Make your own synthwave loop in the browser with a 16-step sequencer.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/synth/",
  },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/synth/",
    siteName: "Patrick Lehmann",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Patrick Lehmann - Synth" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.png"],
  },
};

export default function SynthPage() {
  return (
    <>
      <Navigation />
      <main className="pt-16 sm:pt-20">
        <Synth />
      </main>
    </>
  );
}

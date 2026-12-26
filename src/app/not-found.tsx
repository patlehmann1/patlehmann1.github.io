import type { Metadata } from "next";
import Link from "next/link";
import { Navigation } from "@/components/layout/navigation";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page Not Found | Patrick Lehmann",
};

export default function NotFound() {
  return (
    <>
      <Navigation />
      <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 text-center">
        <p className="text-5xl sm:text-7xl font-display text-primary" aria-hidden="true">404</p>
        <h1 className="text-xl sm:text-2xl font-bold">Page Not Found</h1>
        <p className="text-muted-foreground">This page doesn&apos;t exist, or it moved.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button asChild>
            <Link href="/">Back to Home</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/blog">Read Articles</Link>
          </Button>
        </div>
      </main>
    </>
  );
}

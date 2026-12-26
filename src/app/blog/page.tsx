import { Metadata } from "next";
import { getAllPosts, getAllTags, toPostPreview } from "@/lib/blog";
import { BlogPageClient } from "./blog-client";

export const metadata: Metadata = {
  title: "Articles & Insights | Patrick Lehmann",
  description: "Writing about working with agents, work-life balance, faith, and lessons from the job.",
  keywords: ["coding agents", "agentic development", "work-life balance", "faith", "software engineering", "programming", "blog"],
  alternates: {
    canonical: "/blog/",
  },
  openGraph: {
    title: "Articles & Insights | Patrick Lehmann",
    description: "Writing about working with agents, work-life balance, faith, and lessons from the job.",
    type: "website",
    url: "/blog/",
    siteName: "Patrick Lehmann",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Patrick Lehmann - Articles & Insights" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Articles & Insights | Patrick Lehmann",
    description: "Writing about working with agents, work-life balance, faith, and lessons from the job.",
    images: ["/og-image.png"],
  },
};

export default function BlogPage() {
  return <BlogPageClient allPosts={getAllPosts().map(toPostPreview)} allTags={getAllTags()} />;
}
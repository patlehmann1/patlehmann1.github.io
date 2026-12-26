import { SITE_URL } from "./constants";

export function getPostOgImageUrl(slug: string): string {
  return `${SITE_URL}/og/${slug}.png`;
}

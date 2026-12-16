import { BLOCKED_BOTS, PREVIEW_BOTS } from "@/lib/crawlers";

// The site is private: no search engine or AI crawler may read it. Crawlers that are named
// get their own rule as well, as some only follow a group that names them.
// Link-preview fetchers may still read pages so shared links show the title and image.
export default function robots() {
  return {
    rules: [
      { userAgent: PREVIEW_BOTS.filter((name) => !name.includes(" ")), allow: "/" },
      { userAgent: BLOCKED_BOTS.filter((name) => !name.includes(" ")), disallow: "/" },
      { userAgent: "*", disallow: "/" },
    ],
  };
}

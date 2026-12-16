// Central site settings, used by metadata, robots.txt and sitemap.xml.
// Set NEXT_PUBLIC_SITE_URL to the live domain (e.g. in Vercel project settings)
// so share images and the sitemap use absolute production URLs.
export const SITE = {
  name: "Hausen Developments",
  title: "Hausen Developments | The Benchmark in Boutique Living",
  description:
    "Design-led homes built with integrity, discipline and a promise to deliver more than expected.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
};

import { GetServerSideProps } from "next";
import { BASE_URL } from "../src/config";
import { books } from "../src/data";

type SitemapUrl = { path: string; images?: string[] };

// No lastmod: dates kept by hand went stale, and search engines stop trusting a
// sitemap whose dates are wrong. They ignore priority and changefreq anyway.
const URLS: SitemapUrl[] = [
  { path: "", images: books.map((book) => book.cover.source) },
  ...books.map((book) => ({
    path: `/ouvrages/${book.key}`,
    images: [book.cover, ...book.images].map((image) => image.source),
  })),
  { path: "/biographie" },
  { path: "/contact" },
];

export default function Sitemap() {
  // This component is never rendered - we only use getServerSideProps
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${URLS.map(
  ({ path, images = [] }) => `  <url>
    <loc>${BASE_URL}${path}</loc>
${images
  .map(
    (source) =>
      `    <image:image><image:loc>${BASE_URL}${source}</image:loc></image:image>\n`
  )
  .join("")}  </url>`
).join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "text/xml");
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate");
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
};

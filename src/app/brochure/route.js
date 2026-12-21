import { connection } from "next/server";

// Haus 99 brochure at hausen.ae/brochure. The PDF is hosted on Cloudflare; its address is
// set in Render as BROCHURE_URL (server only, never sent to the browser). Served as a
// download from this site, so it stays behind the same crawler block as every other page.
export async function GET() {
  await connection();
  const source = process.env.BROCHURE_URL;
  if (!source) return new Response("Not found", { status: 404 });

  const file = await fetch(source).catch(() => null);
  if (!file?.ok || !file.body) return new Response("Brochure unavailable", { status: 502 });

  const headers = {
    "Content-Type": "application/pdf",
    "Content-Disposition": 'attachment; filename="Haus-99-Brochure.pdf"',
    "Cache-Control": "private, max-age=300",
  };
  const size = file.headers.get("content-length");
  if (size) headers["Content-Length"] = size;
  return new Response(file.body, { headers });
}

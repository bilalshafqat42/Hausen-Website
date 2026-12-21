import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { connection } from "next/server";

// Haus 99 brochure at hausen.ae/brochure, served as a download from this site so it stays
// behind the same crawler block as every other page. By default the PDF comes from
// assets/ in this repo; set BROCHURE_URL in Render to serve a hosted copy (e.g. Cloudflare)
// instead. Streamed, never held in memory.
const LOCAL_FILE = path.join(process.cwd(), "assets", "haus-99-brochure.pdf");
const HEADERS = {
  "Content-Type": "application/pdf",
  "Content-Disposition": 'attachment; filename="Haus-99-Brochure.pdf"',
  "Cache-Control": "private, max-age=300",
};

export async function GET() {
  await connection();

  const source = process.env.BROCHURE_URL;
  if (source) {
    const file = await fetch(source).catch(() => null);
    if (!file?.ok || !file.body) return new Response("Brochure unavailable", { status: 502 });
    const size = file.headers.get("content-length");
    return new Response(file.body, { headers: size ? { ...HEADERS, "Content-Length": size } : HEADERS });
  }

  const info = await stat(LOCAL_FILE).catch(() => null);
  if (!info) return new Response("Not found", { status: 404 });
  return new Response(Readable.toWeb(createReadStream(LOCAL_FILE)), {
    headers: { ...HEADERS, "Content-Length": String(info.size) },
  });
}

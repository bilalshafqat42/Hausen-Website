import { NextResponse } from "next/server";
import { BLOCKED_BOT_RE, PREVIEW_BOT_RE } from "@/lib/crawlers";

// Refuses known search engine and AI crawlers, for the ones that ignore robots.txt.
// robots.txt itself stays readable so well-behaved crawlers can see they are not welcome.
export function proxy(request) {
  const ua = request.headers.get("user-agent") || "";
  if (BLOCKED_BOT_RE.test(ua) && !PREVIEW_BOT_RE.test(ua)) {
    return new NextResponse("Not available.", {
      status: 403,
      headers: { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" },
    });
  }
  return NextResponse.next();
}

export const config = {
  // Every path, static files and images included, except robots.txt.
  matcher: ["/((?!robots\\.txt).*)"],
};

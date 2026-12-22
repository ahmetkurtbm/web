import { NextResponse, type NextRequest } from "next/server";
import { gateUrl, missingSettings } from "@/lib/config";
import { IDENTITY_HEADER, readIdentity } from "@/lib/identity";

/** Tasarım dosyaları, robots.txt ve /health dışında her adres. */
export const config = { matcher: "/((?!_next/static/|favicon\\.ico$|robots\\.txt$|health$).*)" };

/** Sitenin kendi vercel.app adresinden kapıyı atlayıp gelenleri gate'e yollar. */
export async function proxy(request: NextRequest) {
  const missing = missingSettings();
  if (missing.length > 0) {
    console.error(`Eksik ayar: ${missing.join(", ")}`);
    return refuse(503, "Site şu an hazır değil.");
  }
  if (await readIdentity(request.headers)) return NextResponse.next();
  return toGate(request) ?? refuse(403, "Bu site yalnızca gate üzerinden açılır.");
}

/**
 * Aynı sayfayı gate'in adresinde açar. İmza var ama geçersizse istek zaten gate'ten
 * gelmiştir (anahtarlar farklıdır); geri yollamak sonsuz döngü olurdu.
 */
function toGate(request: NextRequest) {
  const gate = gateUrl();
  const isPageVisit = request.method === "GET" || request.method === "HEAD";
  if (!gate || !isPageVisit || request.headers.has(IDENTITY_HEADER)) return null;
  const url = new URL(gate);
  url.pathname = request.nextUrl.pathname;
  url.search = request.nextUrl.search;
  return NextResponse.redirect(url, { status: 307, headers: { "cache-control": "no-store" } });
}

function refuse(status: number, message: string) {
  return new NextResponse(message, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}

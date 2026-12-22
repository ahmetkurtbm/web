import { NextResponse, type NextRequest } from "next/server";
import { missingSettings } from "@/lib/config";
import { readIdentity } from "@/lib/identity";

/** Tasarım dosyaları, robots.txt ve /health dışında her adres. */
export const config = { matcher: "/((?!_next/static/|favicon\\.ico$|robots\\.txt$|health$).*)" };

/** Sitenin kendi vercel.app adresinden kapıyı atlayıp gelenleri durdurur. */
export async function proxy(request: NextRequest) {
  const missing = missingSettings();
  if (missing.length > 0) {
    console.error(`Eksik ayar: ${missing.join(", ")}`);
    return refuse(503, "Site şu an hazır değil.");
  }
  if (!(await readIdentity(request.headers))) return refuse(403, "Bu site yalnızca gate üzerinden açılır.");
  return NextResponse.next();
}

function refuse(status: number, message: string) {
  return new NextResponse(message, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}

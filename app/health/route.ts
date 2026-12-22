import { missingSettings } from "@/lib/config";

export const dynamic = "force-dynamic";

/** Ayakta mı? monitor doğrudan buraya sorar. */
export async function GET() {
  const ok = missingSettings().length === 0;
  return Response.json({ ok }, { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } });
}

import { SignJWT, jwtVerify } from "jose";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readIdentity, signForApi } from "@/lib/identity";
import { missingSettings } from "@/lib/config";
import { cursor } from "@/lib/api";
import { send } from "@/lib/send";
import { config, proxy } from "@/proxy";

const SECRET = process.env.SIGNING_SECRET!;
const ayse = { sub: "ayse", name: "Ayşe", email: "ayse@example.com", role: "user" };

function sign(claims: Record<string, unknown>, { secret = SECRET, issuer = "gate", audience = "web", age = 0 } = {}) {
  const now = Math.floor(Date.now() / 1000) - age;
  return new SignJWT({ rid: "istek-1", ...claims }).setProtectedHeader({ alg: "HS256" }).setIssuer(issuer).setAudience(audience)
    .setIssuedAt(now).setExpirationTime(now + 60).sign(new TextEncoder().encode(secret));
}
const visit = (token?: string) => proxy(new NextRequest("https://web.test/", { headers: token ? { "x-gate-identity": token } : {} }));

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("gate imzası", () => {
  it("imzasız ve yanlış imzalı istekleri durdurur", async () => {
    expect((await visit()).status).toBe(403);
    expect((await visit(await sign(ayse, { secret: "baska-bir-anahtar-baska-bir-anahtar" }))).status).toBe(403);
    expect((await visit(await sign(ayse, { audience: "api" }))).status).toBe(403);
    expect((await visit(await sign(ayse, { issuer: "web" }))).status).toBe(403);
    expect((await visit(await sign(ayse, { age: 120 }))).status).toBe(403);
    expect((await visit(await sign(ayse))).status).toBe(200);
  });

  it("kendi adresine geleni aynı sayfayla gate'e yollar", async () => {
    vi.stubEnv("GATE_URL", "https://gate.test/");
    const open = (path: string, init?: { method?: string; headers?: Record<string, string> }) => proxy(new NextRequest(`https://web.test${path}`, init));
    expect((await open("/notes?before=3")).headers.get("location")).toBe("https://gate.test/notes?before=3");
    expect(new URL((await open("//baska.test/x")).headers.get("location")!).host).toBe("gate.test");
    expect((await open("/", { method: "POST" })).status).toBe(403);
    // Anahtarlar farklıysa gate ile web arasında döngü oluşmaz.
    expect((await open("/", { headers: { "x-gate-identity": "bozuk" } })).status).toBe(403);
    expect((await open("/", { headers: { "x-gate-identity": await sign(ayse) } })).status).toBe(200);
  });

  it("yalnızca tasarım dosyaları ve /health imzasız açılır", () => {
    const matcher = new RegExp(`^${config.matcher}$`);
    for (const path of ["/_next/static/a.js", "/robots.txt", "/favicon.ico", "/health"]) expect(matcher.test(path), path).toBe(false);
    for (const path of ["/", "/admin", "/health/x", "/healthy", "/_next/image", "/_next/data/x/admin.json", "/robots.txt/admin", "/_next/staticx"]) expect(matcher.test(path), path).toBe(true);
  });

  it("rolü tam olarak okur", async () => {
    const role = async (value: unknown) => (await readIdentity(new Headers({ "x-gate-identity": await sign({ ...ayse, role: value }) })))?.user?.role;
    expect(await role("admin")).toBe("admin");
    expect(await role("Admin")).toBe("user");
    expect(await role(undefined)).toBe("user");
  });

  it("api için aynı kullanıcı adına kısa ömürlü imza atar", async () => {
    const identity = (await readIdentity(new Headers({ "x-gate-identity": await sign(ayse) })))!;
    const { payload } = await jwtVerify(await signForApi(identity), new TextEncoder().encode(SECRET), { issuer: "web", audience: "api" });
    expect(payload).toMatchObject({ ...ayse, rid: "istek-1" });
    expect(payload.exp! - payload.iat!).toBe(60);
  });
});

describe("ayarlar", () => {
  it("canlıda anahtar eksikse site kapalı kalır, demo açılmaz", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("SIGNING_SECRET", "");
    expect((await visit()).status).toBe(200); // yerelde demo
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("VERCEL_ENV", "production");
    expect((await visit()).status).toBe(503);
    vi.stubEnv("SIGNING_SECRET", SECRET);
    vi.stubEnv("API_URL", "");
    expect(missingSettings()).toEqual(["API_URL"]);
    log.mockRestore();
  });
});

describe("yardımcılar", () => {
  it("bozuk sayfa numarasını yok sayar", () => {
    expect(cursor("12")).toBe("12");
    for (const value of [undefined, "", "x", "0", "1&limit=100", ["1", "2"]]) expect(cursor(value)).toBeUndefined();
  });

  it("api hatasını okunur mesaja çevirir", async () => {
    const answer = (status: number, body: string) => vi.stubGlobal("fetch", async () => new Response(body, { status }));
    answer(400, JSON.stringify({ error: "Geçersiz.", fields: { title: "Çok kısa." } }));
    expect(await send("POST", "/api/notes", {})).toEqual({ ok: false, error: "Geçersiz. Çok kısa." });
    answer(502, "<html>");
    expect(await send("DELETE", "/api/notes/1")).toEqual({ ok: false, error: "İşlem tamamlanamadı." });
    vi.stubGlobal("fetch", async () => { throw new TypeError("ağ"); });
    expect((await send("DELETE", "/api/notes/1")).ok).toBe(false);
  });
});

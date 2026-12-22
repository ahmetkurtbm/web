import "server-only";
import { randomUUID } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { isDemoMode, signingSecret } from "@/lib/config";

export const IDENTITY_HEADER = "x-gate-identity";

export type User = { id: string; name: string; email: string; role: "user" | "admin" };
/** user yoksa istek kapıdan geçmiş ama ziyaretçi giriş yapmamıştır. */
export type Identity = { user: User | null; requestId: string };

const DEMO_USER: User = { id: "demo", name: "Demo Yönetici", email: "demo@example.com", role: "admin" };

const key = () => new TextEncoder().encode(signingSecret());

/** İsteğin gate'ten geldiğini imzadan anlar. İmza yoksa, bozuksa ya da süresi geçmişse null döner. */
export async function readIdentity(headers: Headers): Promise<Identity | null> {
  if (isDemoMode()) return { user: DEMO_USER, requestId: randomUUID() };
  try {
    const { payload } = await jwtVerify(headers.get(IDENTITY_HEADER) ?? "", key(), {
      algorithms: ["HS256"], issuer: "gate", audience: "web", maxTokenAge: "60s", clockTolerance: 5, requiredClaims: ["exp"],
    });
    const requestId = typeof payload.rid === "string" ? payload.rid : randomUUID();
    if (!payload.sub) return { user: null, requestId };
    const { sub, name, email, role } = payload;
    if (typeof name !== "string" || typeof email !== "string") return null;
    return { user: { id: sub, name, email, role: role === "admin" ? "admin" : "user" }, requestId };
  } catch {
    return null;
  }
}

/** web'in sunucusu api'yi gate'e uğramadan çağırır; aynı kullanıcı adına kendi imzasını atar. */
export function signForApi({ user, requestId }: Identity) {
  const claims = user ? { name: user.name, email: user.email, role: user.role } : {};
  const token = new SignJWT({ ...claims, rid: requestId })
    .setProtectedHeader({ alg: "HS256" }).setIssuer("web").setAudience("api").setIssuedAt().setExpirationTime("60s");
  if (user) token.setSubject(user.id);
  return token.sign(key());
}

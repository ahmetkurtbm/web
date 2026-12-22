import "server-only";

/** Sondaki eğik çizgiyi atar; boş değer "tanımlı değil" sayılır. */
function address(value: string | undefined) {
  return value?.trim().replace(/\/+$/, "") || undefined;
}

/** Demo: gate olmadan, sahte kullanıcıyla deneme. Canlıda hiçbir zaman açılmaz. */
export function isDemoMode() {
  const isProduction = process.env.VERCEL ? process.env.VERCEL_ENV !== "preview" : process.env.NODE_ENV === "production";
  return !signingSecret() && !isProduction;
}

/** gate'in kimlik imzasını doğrular, api'ye giden isteği imzalar. */
export function signingSecret() {
  return process.env.SIGNING_SECRET?.trim() || undefined;
}

export function apiUrl() {
  return address(process.env.API_URL) ?? (isDemoMode() ? "http://localhost:3001" : undefined);
}

/** Sitenin ziyaretçiye açık adresi: gate. */
export function gateUrl() {
  return address(process.env.GATE_URL);
}

/** auth'taki "Hesap ve güvenlik" sayfası. */
export function accountUrl() {
  const url = address(process.env.AUTH_URL);
  return url && `${url}/account`;
}

/** Eksik ayar varsa site açılmaz. */
export function missingSettings() {
  if (isDemoMode()) return [];
  const missing: string[] = [];
  if ((signingSecret()?.length ?? 0) < 32) missing.push("SIGNING_SECRET");
  if (!apiUrl()) missing.push("API_URL");
  return missing;
}

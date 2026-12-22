type Result = { ok: true } | { ok: false; error: string };

/** Tarayıcıdan api'ye kaydetme, değiştirme ve silme. İstek gate'ten geçer; oturumu ve yetkiyi gate ile api denetler. */
export async function send(method: "POST" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<Result> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: "Cevap alınamadı. İşlem yapılmış olabilir; yeniden denemeden önce sayfayı yenileyip bak." };
  }
  if (response.ok) return { ok: true };
  if (response.status === 401) return { ok: false, error: "Oturumun kapanmış. Sayfayı yenileyip giriş yap." };
  const answer = await response.json().catch(() => null) as { error?: string; fields?: Record<string, string> } | null;
  const details = Object.values(answer?.fields ?? {}).join(" ");
  return { ok: false, error: [answer?.error ?? "İşlem tamamlanamadı.", details].filter(Boolean).join(" ") };
}

import "server-only";
import { apiUrl, isDemoMode } from "@/lib/config";
import { currentIdentity } from "@/lib/current-user";
import { IDENTITY_HEADER, signForApi } from "@/lib/identity";

export type Page<T> = { items: T[]; nextCursor: string | null };
export type Note = { id: string; title: string; body: string; createdAt: string; updatedAt: string };
export type Announcement = { id: string; title: string; body: string; createdAt: string };

/**
 * Sayfa açılırken veriyi sunucudan okur. Kaydetme ve silme tarayıcıdan
 * /api adresine gider (lib/send.ts).
 */
async function read<T>(path: string, search: Record<string, string | undefined> = {}): Promise<T> {
  const url = new URL(path, apiUrl());
  for (const [name, value] of Object.entries(search)) if (value) url.searchParams.set(name, value);
  const headers = isDemoMode() ? undefined : { [IDENTITY_HEADER]: await signForApi(await currentIdentity()) };
  const response = await fetch(url, { headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`api ${path} için ${response.status} döndü.`);
  return response.json() as Promise<T>;
}

type PageOptions = { limit?: number; before?: string };

export const listNotes = ({ limit = 20, before }: PageOptions = {}) =>
  read<Page<Note>>("/api/notes", { limit: String(limit), before });

export const listAnnouncements = ({ limit = 20, before }: PageOptions = {}) =>
  read<Page<Announcement>>("/api/public/announcements", { limit: String(limit), before });

/** Adresteki ?before= değeri. Elle bozulmuşsa yok sayılır, liste baştan açılır. */
export function cursor(value: string | string[] | undefined) {
  return typeof value === "string" && /^[1-9]\d{0,17}$/.test(value) ? value : undefined;
}

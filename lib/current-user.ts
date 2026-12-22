import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { readIdentity, type Identity, type User } from "@/lib/identity";

/** Bu isteğin imzası. proxy.ts'ten bağımsız olarak yeniden doğrulanır; istek başına bir kez çalışır. */
export const currentIdentity = cache(async (): Promise<Identity> => {
  const identity = await readIdentity(await headers());
  if (!identity) throw new Error("gate imzası yok.");
  return identity;
});

/** Giriş isteyen her sayfa bununla başlar. */
export async function requireUser(): Promise<User> {
  const { user } = await currentIdentity();
  if (!user) redirect("/gate/login");
  return user;
}

/** Yönetici sayfaları. Yetkisi olmayana sayfanın varlığı da söylenmez. */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") notFound();
  return user;
}

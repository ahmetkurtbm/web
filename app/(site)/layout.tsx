import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { Nav } from "@/components/nav";
import { SignOutButton } from "@/components/sign-out-button";
import { accountUrl } from "@/lib/config";
import { requireUser } from "@/lib/current-user";

/** Sitenin iskeleti: solda menü, sağda sayfa. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const account = accountUrl();
  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/"><Brand /></Link>
        <Nav isAdmin={user.role === "admin"} />
        <div className="sidebar-user">
          <div>
            <strong>{user.name}</strong>
            <small>{user.email}</small>
            {account && <small><a className="underline" href={account}>Hesabım</a></small>}
          </div>
          <SignOutButton />
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}

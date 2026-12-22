"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Blocks, House, Megaphone, NotebookPen, Settings2 } from "lucide-react";

/** Yeni sayfa eklerken menüye buradan bir satır ekle. */
const links = [
  { href: "/", label: "Özet", icon: House, adminOnly: false },
  { href: "/notes", label: "Notlar", icon: NotebookPen, adminOnly: false },
  { href: "/announcements", label: "Duyurular", icon: Megaphone, adminOnly: false },
  { href: "/components", label: "Bileşenler", icon: Blocks, adminOnly: false },
  { href: "/admin", label: "Yönetim", icon: Settings2, adminOnly: true },
];

export function Nav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Ana menü">
      {links.filter((link) => isAdmin || !link.adminOnly).map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><Icon size={18} />{label}</Link>
      ))}
    </nav>
  );
}

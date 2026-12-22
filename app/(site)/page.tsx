import Link from "next/link";
import { Card, Empty, PageHead } from "@/components/ui";
import { listAnnouncements, listNotes } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Özet" };

export default async function HomePage() {
  const user = await requireUser();
  const [announcements, notes] = await Promise.all([listAnnouncements({ limit: 3 }), listNotes({ limit: 3 })]);
  return (
    <>
      <PageHead title={`Merhaba, ${user.name}`}>Son duyurular ve son notların.</PageHead>
      <div className="halves">
        <Card title="Duyurular" action={<Link className="link" href="/announcements">Tümü</Link>}>
          {announcements.items.length === 0 && <Empty title="Duyuru yok">Yeni duyurular burada görünür.</Empty>}
          <ul className="rows">
            {announcements.items.map((item) => (
              <li className="row" key={item.id}><div className="row-main"><strong>{item.title}</strong><small><time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></small></div></li>
            ))}
          </ul>
        </Card>
        <Card title="Notlarım" action={<Link className="link" href="/notes">Tümü</Link>}>
          {notes.items.length === 0 && <Empty title="Henüz notun yok">Notlar sayfasından ilkini ekleyebilirsin.</Empty>}
          <ul className="rows">
            {notes.items.map((note) => (
              <li className="row" key={note.id}><div className="row-main"><strong>{note.title}</strong><small><time dateTime={note.createdAt}>{formatDate(note.createdAt)}</time></small></div></li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

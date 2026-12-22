import { Pager } from "@/components/pager";
import { Card, Empty, PageHead } from "@/components/ui";
import { cursor, listAnnouncements } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Duyurular" };

export default async function AnnouncementsPage({ searchParams }: PageProps<"/announcements">) {
  await requireUser();
  const before = cursor((await searchParams).before);
  const announcements = await listAnnouncements({ before });
  return (
    <>
      <PageHead title="Duyurular">Yöneticilerin herkese yazdıkları.</PageHead>
      <Card title="Tüm duyurular">
        {announcements.items.length === 0 && <Empty title="Duyuru yok">Yeni duyurular burada görünür.</Empty>}
        <ul className="rows">
          {announcements.items.map((item) => (
            <li className="row" key={item.id}>
              <div className="row-main">
                <strong>{item.title}</strong>
                {item.body && <p className="prose">{item.body}</p>}
                <small><time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></small>
              </div>
            </li>
          ))}
        </ul>
        <Pager path="/announcements" isFirst={!before} nextCursor={announcements.nextCursor} />
      </Card>
    </>
  );
}

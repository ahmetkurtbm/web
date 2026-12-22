import { CreateForm } from "@/components/create-form";
import { DeleteButton } from "@/components/delete-button";
import { Pager } from "@/components/pager";
import { Card, Empty, PageHead } from "@/components/ui";
import { cursor, listAnnouncements } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Yönetim" };

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const before = cursor((await searchParams).before);
  const announcements = await listAnnouncements({ before });
  return (
    <>
      <PageHead title="Yönetim">Duyuru ekle ve kaldır. Bu sayfayı yalnızca yöneticiler görür.</PageHead>
      <div className="split">
        <Card title="Yayındaki duyurular">
          {announcements.items.length === 0 && <Empty title="Duyuru yok">Yeni duyuru formundan ilkini yaz.</Empty>}
          <ul className="rows">
            {announcements.items.map((item) => (
              <li className="row" key={item.id}>
                <div className="row-main"><strong>{item.title}</strong><small><time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></small></div>
                <DeleteButton path={`/api/admin/announcements/${item.id}`} name={item.title} />
              </li>
            ))}
          </ul>
          <Pager path="/admin" isFirst={!before} nextCursor={announcements.nextCursor} />
        </Card>
        <Card title="Yeni duyuru" description="Giriş yapan herkes görür.">
          <CreateForm path="/api/admin/announcements" bodyMax={5_000} submitLabel="Duyuruyu yayınla" doneMessage="Duyuru yayınlandı." />
        </Card>
      </div>
    </>
  );
}

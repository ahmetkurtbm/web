import { CreateForm } from "@/components/create-form";
import { NoteRow } from "@/components/note-row";
import { Pager } from "@/components/pager";
import { Card, Empty, PageHead } from "@/components/ui";
import { cursor, listNotes } from "@/lib/api";
import { requireUser } from "@/lib/current-user";

export const metadata = { title: "Notlar" };

export default async function NotesPage({ searchParams }: PageProps<"/notes">) {
  await requireUser();
  const before = cursor((await searchParams).before);
  const notes = await listNotes({ before });
  return (
    <>
      <PageHead title="Notlar">Notlarını yalnızca sen görürsün.</PageHead>
      <div className="split">
        <Card title="Notlarım">
          {notes.items.length === 0 && <Empty title="Burada not yok">Yeni not formundan ekleyebilirsin.</Empty>}
          <ul className="rows">{notes.items.map((note) => <NoteRow key={note.id} note={note} />)}</ul>
          <Pager path="/notes" isFirst={!before} nextCursor={notes.nextCursor} />
        </Card>
        <Card title="Yeni not">
          <CreateForm path="/api/notes" bodyMax={10_000} submitLabel="Not ekle" doneMessage="Not eklendi." />
        </Card>
      </div>
    </>
  );
}

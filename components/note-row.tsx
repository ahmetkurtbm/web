"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { DeleteButton } from "@/components/delete-button";
import { TextArea } from "@/components/text-area";
import { Button, Field, Notice } from "@/components/ui";
import type { Note } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { send } from "@/lib/send";

export function NoteRow({ note }: { note: Note }) {
  const router = useRouter();
  const path = `/api/notes/${note.id}`;
  const [editing, setEditing] = useState(false);
  const [busy, start] = useTransition();
  const [error, setError] = useState("");

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    // Form, yeni metin listeye gelince kapanır; böylece eski metin yeniden düzenlenemez.
    start(async () => {
      const answer = await send("PATCH", path, { title: data.get("title"), body: data.get("body") });
      start(() => {
        setError(answer.ok ? "" : answer.error);
        if (!answer.ok) return;
        setEditing(false);
        router.refresh();
      });
    });
  }

  if (editing) {
    return (
      <li className="row">
        <form onSubmit={save}>
          <fieldset className="form" disabled={busy}>
            <Field label="Başlık" name="title" defaultValue={note.title} maxLength={200} required autoFocus />
            <TextArea label="Metin" name="body" defaultValue={note.body} maxLength={10_000} />
            {error && <Notice tone="red">{error}</Notice>}
            <div className="actions">
              <Button variant="primary" type="submit">{busy ? "Kaydediliyor…" : "Kaydet"}</Button>
              <Button onClick={() => { setError(""); setEditing(false); }}>Vazgeç</Button>
            </div>
          </fieldset>
        </form>
      </li>
    );
  }

  return (
    <li className="row">
      <div className="row-main">
        <strong>{note.title}</strong>
        {note.body && <p className="prose">{note.body}</p>}
        <small><time dateTime={note.createdAt}>{formatDate(note.createdAt)}</time></small>
      </div>
      <Button onClick={() => setEditing(true)} aria-label={`${note.title}: düzenle`}>Düzenle</Button>
      <DeleteButton path={path} name={note.title} />
    </li>
  );
}

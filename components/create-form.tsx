"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { TextArea } from "@/components/text-area";
import { Button, Field, Notice } from "@/components/ui";
import { send } from "@/lib/send";

const noSubscription = () => () => {};

type Props = { path: string; bodyMax: number; submitLabel: string; doneMessage: string };

/** Başlık ve metinden oluşan yeni kayıt formu: notlar ve duyurular. */
export function CreateForm({ path, bodyMax, submitLabel, doneMessage }: Props) {
  const router = useRouter();
  const [busy, start] = useTransition();
  // Sayfa tam yüklenmeden gönderilen form metni adres çubuğuna yazardı; düğme o ana kadar kapalıdır.
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const [result, setResult] = useState<{ tone: "green" | "red"; text: string } | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    // busy, liste yenilenene kadar sürer; bu arada alanlara yazılamaz.
    start(async () => {
      const answer = await send("POST", path, { title: data.get("title"), body: data.get("body") });
      if (answer.ok) form.reset();
      start(() => {
        setResult(answer.ok ? { tone: "green", text: doneMessage } : { tone: "red", text: answer.error });
        if (answer.ok) router.refresh();
      });
    });
  }

  return (
    <form onSubmit={submit}>
      <fieldset className="form" disabled={busy}>
        <Field label="Başlık" name="title" maxLength={200} required />
        <TextArea label="Metin" name="body" maxLength={bodyMax} />
        {result && <Notice tone={result.tone}>{result.text}</Notice>}
        <Button variant="primary" full type="submit" disabled={!ready}>{busy ? "Kaydediliyor…" : submitLabel}</Button>
      </fieldset>
    </form>
  );
}

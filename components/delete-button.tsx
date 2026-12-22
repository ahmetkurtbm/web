"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, Notice } from "@/components/ui";
import { send } from "@/lib/send";

export function DeleteButton({ path, name }: { path: string; name: string }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [error, setError] = useState("");

  function remove() {
    if (!confirm(`“${name}” silinsin mi? Bu işlem geri alınamaz.`)) return;
    start(async () => {
      const answer = await send("DELETE", path);
      start(() => {
        setError(answer.ok ? "" : answer.error);
        if (answer.ok) router.refresh();
      });
    });
  }

  return (
    <>
      <Button variant="danger" disabled={busy} onClick={remove} aria-label={`${name}: sil`}>Sil</Button>
      {error && <Notice tone="red">{error}</Notice>}
    </>
  );
}

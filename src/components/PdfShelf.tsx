"use client";
import { useEffect, useState } from "react";
import type { LibraryCopy } from "@/lib/library-copy";
import s from "./PdfReader.module.css";

export const pdfUrl = (id: string) => `/pdf/${encodeURIComponent(id)}.pdf`;

/** The "read" and "download" buttons on a book's page, shown once the file is known to exist. */
export default function PdfShelf({ id, copy, onRead }: { id: string; copy: LibraryCopy["pdf"]; onRead: () => void }) {
  const [state, setState] = useState<"checking" | "ready" | "missing">("checking");

  useEffect(() => {
    const ctrl = new AbortController();
    setState("checking");
    fetch(pdfUrl(id), { method: "HEAD", signal: ctrl.signal })
      .then((r) => setState(r.ok && r.headers.get("content-type")?.includes("pdf") ? "ready" : "missing"))
      .catch(() => {
        if (!ctrl.signal.aborted) setState("missing");
      });
    return () => ctrl.abort();
  }, [id]);

  if (state !== "ready") return <p className={s.shelfNote}>{state === "checking" ? copy.checking : copy.missing}</p>;

  return (
    <div className={s.shelfActions}>
      <button type="button" className={s.primary} onClick={onRead}>{copy.read}</button>
      <a className={s.secondary} href={pdfUrl(id)} download={`${id}.pdf`}>{copy.download}</a>
    </div>
  );
}

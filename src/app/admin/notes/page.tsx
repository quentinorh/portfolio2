"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useFeedback } from "../components/AdminFeedback";
import { adminFetch, useRequireSession } from "../components/useRequireSession";
import { Button, LoadingState, PageHeading, Panel, cx, inputClass, monoInputClass } from "../components/ui";

type SaveState = "idle" | "pending" | "saving" | "saved" | "error";

export default function AdminNotesPage() {
  const status = useRequireSession();
  const { toast } = useFeedback();
  const [notes, setNotes] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [markdown, setMarkdown] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") return;
    adminFetch<{ notes: string | null }>("/api/admin/notes")
      .then((data) => setNotes(data.notes ?? ""))
      .catch((e) => toast(e instanceof Error ? e.message : "Chargement des notes impossible", "error"))
      .finally(() => setLoaded(true));
  }, [status, toast]);

  const saveNotes = useCallback(async (value: string) => {
    setSaveState("saving");
    try {
      await adminFetch("/api/admin/notes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: value }),
      });
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, []);

  // Sauvegarde automatique une seconde après la dernière frappe
  const handleChange = (value: string) => {
    setNotes(value);
    setSaveState("pending");
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => saveNotes(value), 1000);
  };

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await adminFetch<{ markdown: string }>("/api/admin/posts/export");
      setMarkdown(data.markdown);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Export impossible", "error");
    } finally {
      setExporting(false);
    }
  };

  const handleCopy = async () => {
    if (!markdown) return;
    try {
      await navigator.clipboard.writeText(markdown);
      toast("Markdown copié dans le presse-papier");
    } catch {
      toast("Copie impossible : sélectionne le texte à la main", "error");
    }
  };

  const handleDownload = () => {
    if (!markdown) return;
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `projets-${new Date().toISOString().slice(0, 10)}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (status !== "authenticated" || !loaded) return <LoadingState />;

  const saveLabel: Record<SaveState, string> = {
    idle: "Sauvegarde automatique",
    pending: "Modifications en attente…",
    saving: "Sauvegarde…",
    saved: "Enregistré",
    error: "Échec de la sauvegarde, réessaie",
  };

  return (
    <>
      <PageHeading title="Notes & export" subtitle="Brouillon d’idées, projets à ajouter, export des textes" />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Panel
          title="Notes personnelles"
          description="Visibles uniquement ici."
          actions={
            <span
              aria-live="polite"
              className={cx("font-mono text-[11px]", saveState === "error" ? "text-accent" : "text-muted")}
            >
              {saveState === "saved" ? "✓ " : ""}
              {saveLabel[saveState]}
            </span>
          }
        >
          <label htmlFor="admin-notes" className="sr-only">Notes personnelles</label>
          <textarea
            id="admin-notes"
            value={notes}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Titres des projets à ajouter, idées, à faire…"
            rows={22}
            className={cx(inputClass, "min-h-[16rem] resize-y leading-relaxed")}
          />
        </Panel>

        <Panel
          title="Export Markdown"
          description="Titres et textes de tous les projets publiés, pour un CV, un dossier ou une candidature."
        >
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleExport} disabled={exporting} size="sm">
              {exporting ? "Génération…" : markdown ? "Régénérer" : "Générer"}
            </Button>
            {markdown && (
              <>
                <Button variant="secondary" size="sm" onClick={handleCopy}>
                  Copier
                </Button>
                <Button variant="secondary" size="sm" onClick={handleDownload}>
                  Télécharger .md
                </Button>
              </>
            )}
          </div>
          {markdown && (
            <>
              <label htmlFor="export-md" className="sr-only">Markdown exporté</label>
              <textarea
                id="export-md"
                readOnly
                value={markdown}
                rows={16}
                className={cx(monoInputClass, "mt-4 resize-y bg-card text-xs")}
              />
            </>
          )}
        </Panel>
      </div>
    </>
  );
}

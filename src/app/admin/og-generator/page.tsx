"use client";

import { useEffect, useRef, useState } from "react";
import { useFeedback } from "../components/AdminFeedback";
import { adminFetch, useRequireSession } from "../components/useRequireSession";
import { Button, EmptyState, LoadingState, PageHeading, Panel, cx, inputClass } from "../components/ui";

interface PostWithPhoto {
  id: string;
  title: string | null;
  photoUrl: string | null;
}

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

/** Couleurs proposées : celles du site, plus un noir. */
const SWATCHES = [
  { label: "Encre", value: "#1f1e1b" },
  { label: "Papier", value: "#efebe4" },
  { label: "Blanc", value: "#ffffff" },
  { label: "Rouge", value: "#e2462c" },
];

function computeGrid(count: number): { cols: number; rows: number } {
  if (count <= 1) return { cols: 1, rows: 1 };
  if (count <= 2) return { cols: 2, rows: 1 };
  if (count <= 4) return { cols: 2, rows: 2 };
  if (count <= 6) return { cols: 3, rows: 2 };
  if (count <= 9) return { cols: 3, rows: 3 };
  if (count <= 12) return { cols: 4, rows: 3 };
  if (count <= 16) return { cols: 4, rows: 4 };
  if (count <= 20) return { cols: 5, rows: 4 };
  const cols = Math.ceil(Math.sqrt(count * (OG_WIDTH / OG_HEIGHT)));
  return { cols, rows: Math.ceil(count / cols) };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Dessine une image en mode « object-fit: cover » dans un rectangle. */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}

export default function OgGeneratorPage() {
  const status = useRequireSession();
  const { toast } = useFeedback();
  const [posts, setPosts] = useState<PostWithPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [gap, setGap] = useState(0);
  const [bgColor, setBgColor] = useState("#1f1e1b");
  const [exporting, setExporting] = useState(false);
  const [scale, setScale] = useState(0.6);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status !== "authenticated") return;
    adminFetch<PostWithPhoto[]>("/api/admin/og-generator")
      .then(setPosts)
      .catch((e) => toast(e instanceof Error ? e.message : "Chargement impossible", "error"))
      .finally(() => setLoading(false));
  }, [status, toast]);

  // L'aperçu s'adapte à la largeur disponible
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / OG_WIDTH)));
    observer.observe(frame);
    return () => observer.disconnect();
  }, [loading]);

  const photos = posts.filter((p): p is PostWithPhoto & { photoUrl: string } => Boolean(p.photoUrl));
  const { cols, rows } = computeGrid(photos.length);

  const handleDownload = async () => {
    setExporting(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = OG_WIDTH;
      canvas.height = OG_HEIGHT;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, OG_WIDTH, OG_HEIGHT);
      const cellW = (OG_WIDTH - gap * (cols + 1)) / cols;
      const cellH = (OG_HEIGHT - gap * (rows + 1)) / rows;
      const images = await Promise.all(photos.map((p) => loadImage(p.photoUrl)));
      images.forEach((img, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        drawCover(ctx, img, gap + col * (cellW + gap), gap + row * (cellH + gap), cellW, cellH);
      });
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Image non générée");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "imageOG.png";
      link.click();
      URL.revokeObjectURL(url);
      toast("Image téléchargée : remplace public/imageOG.png pour la mettre en ligne");
    } catch {
      toast("Téléchargement impossible (une image n’a pas pu être chargée)", "error");
    } finally {
      setExporting(false);
    }
  };

  if (status !== "authenticated" || loading) return <LoadingState />;

  return (
    <>
      <PageHeading
        title="Image de partage"
        subtitle={`${OG_WIDTH} × ${OG_HEIGHT} px · ${photos.length} photos · grille ${cols} × ${rows}`}
        actions={
          photos.length > 0 && (
            <Button onClick={handleDownload} disabled={exporting}>
              {exporting ? "Génération…" : "Télécharger en PNG"}
            </Button>
          )
        }
      />

      <p className="mb-6 max-w-2xl text-sm text-ink-soft">
        L’image affichée quand le site est partagé (réseaux sociaux, messageries). Elle assemble la photo principale de
        chaque projet publié, dans l’ordre du site.
      </p>

      {photos.length === 0 ? (
        <EmptyState title="Aucun projet publié avec une photo" />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[16rem_minmax(0,1fr)]">
          <Panel title="Réglages">
            <div className="space-y-6">
              <div>
                <label htmlFor="og-gap" className="mb-1.5 flex justify-between font-mono text-xs text-ink-soft">
                  Espacement <span className="text-muted">{gap} px</span>
                </label>
                <input
                  id="og-gap"
                  type="range"
                  min={0}
                  max={16}
                  value={gap}
                  onChange={(e) => setGap(Number(e.target.value))}
                  className="w-full accent-[#e2462c]"
                />
              </div>
              <div>
                <p className="mb-1.5 font-mono text-xs text-ink-soft">Fond</p>
                <div className="flex flex-wrap items-center gap-2">
                  {SWATCHES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      aria-label={s.label}
                      aria-pressed={bgColor === s.value}
                      title={s.label}
                      onClick={() => setBgColor(s.value)}
                      className={cx(
                        "h-8 w-8 rounded-full border",
                        bgColor === s.value ? "border-ink ring-2 ring-accent ring-offset-2" : "border-ink/30",
                      )}
                      style={{ backgroundColor: s.value }}
                    />
                  ))}
                  <label className="relative h-8 w-8 overflow-hidden rounded-full border border-ink/30" title="Autre couleur">
                    <span className="sr-only">Autre couleur</span>
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="absolute -inset-2 h-12 w-12 cursor-pointer"
                    />
                  </label>
                </div>
                <input
                  aria-label="Code couleur du fond"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className={cx(inputClass, "mt-2 py-1 font-mono text-xs")}
                />
              </div>
            </div>
          </Panel>

          <div ref={frameRef} className="min-w-0">
            <div
              className="overflow-hidden rounded-lg border border-ink"
              style={{ width: OG_WIDTH * scale, height: OG_HEIGHT * scale }}
            >
              <div
                style={{
                  width: OG_WIDTH,
                  height: OG_HEIGHT,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                  backgroundColor: bgColor,
                  display: "grid",
                  gridTemplateColumns: `repeat(${cols}, 1fr)`,
                  gridTemplateRows: `repeat(${rows}, 1fr)`,
                  gap: `${gap}px`,
                  padding: `${gap}px`,
                }}
              >
                {photos.map((post) => (
                  <div key={post.id} className="relative overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.photoUrl}
                      alt={post.title || ""}
                      className="absolute inset-0 h-full w-full object-cover"
                      crossOrigin="anonymous"
                    />
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-3 font-mono text-[11px] text-muted">
              Aperçu à {Math.round(scale * 100)} %. Le PNG téléchargé fait exactement {OG_WIDTH} × {OG_HEIGHT} px.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

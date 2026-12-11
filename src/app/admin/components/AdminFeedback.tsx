"use client";

/**
 * Notifications (toasts) et boîte de confirmation de l'administration.
 * Remplacent alert() et confirm() du navigateur.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button, cx } from "./ui";

type ToastTone = "success" | "error" | "info";
type Toast = { id: number; message: string; tone: ToastTone };

type ConfirmOptions = {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
};

type FeedbackContextValue = {
  toast: (message: string, tone?: ToastTone) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function useFeedback(): FeedbackContextValue {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error("useFeedback doit être utilisé dans <AdminFeedbackProvider>");
  return value;
}

export function AdminFeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [pending, setPending] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);
  const nextId = useRef(1);

  const toast = useCallback((message: string, tone: ToastTone = "success") => {
    const id = nextId.current++;
    setToasts((list) => [...list, { id, message, tone }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), tone === "error" ? 6000 : 3200);
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => {
    setPending(options);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const close = (value: boolean) => {
    resolverRef.current?.(value);
    resolverRef.current = null;
    setPending(null);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={cx(
              "pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-[4px_4px_0_0_rgba(31,30,27,1)]",
              t.tone === "error" ? "border-accent bg-white text-accent" : "border-ink bg-white text-ink",
            )}
          >
            <span
              aria-hidden="true"
              className={cx(
                "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                t.tone === "success" && "bg-ink",
                t.tone === "error" && "bg-accent",
                t.tone === "info" && "bg-muted",
              )}
            />
            <span className="min-w-0">{t.message}</span>
          </div>
        ))}
      </div>

      {pending && <ConfirmDialog options={pending} onClose={close} />}
    </FeedbackContext.Provider>
  );
}

function ConfirmDialog({
  options,
  onClose,
}: {
  options: ConfirmOptions;
  onClose: (value: boolean) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose(false);
      }}
      onClick={(e) => {
        // clic sur le fond (hors de la carte) = annuler
        if (e.target === dialogRef.current) onClose(false);
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl border border-ink bg-white p-0 text-ink shadow-[6px_6px_0_0_rgba(31,30,27,1)] backdrop:bg-ink/30 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <h2 id="confirm-title" className="font-display text-xl">
          {options.title}
        </h2>
        {options.message && <div className="mt-3 text-sm text-ink-soft">{options.message}</div>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onClose(false)} autoFocus>
            Annuler
          </Button>
          <Button variant={options.danger ? "danger" : "primary"} onClick={() => onClose(true)}>
            {options.confirmLabel ?? "Confirmer"}
          </Button>
        </div>
      </div>
    </dialog>
  );
}

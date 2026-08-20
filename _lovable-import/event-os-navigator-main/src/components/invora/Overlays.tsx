import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export function BottomSheet({
  open, onClose, title, children,
}: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  return (
    <div
      aria-hidden={!open}
      className={cn(
        "fixed inset-0 z-50 transition-opacity",
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={ref}
        className={cn(
          "absolute inset-x-0 bottom-0 mx-auto max-w-[430px] rounded-t-[28px] glass-panel p-5 pb-[max(env(safe-area-inset-bottom),20px)] transition-transform duration-300",
          open ? "translate-y-0" : "translate-y-full"
        )}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-white/20" />
        {title && (
          <div className="mb-3 flex items-center justify-between">
            <div className="font-display text-lg">{title}</div>
            <button onClick={onClose} className="press grid h-8 w-8 place-items-center rounded-full bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function CoachMark({
  storageKey, children,
}: { storageKey: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const seen = window.localStorage.getItem(storageKey);
    if (seen && ref.current) ref.current.style.display = "none";
  }, [storageKey]);
  return (
    <div
      ref={ref}
      className="relative mb-3 flex items-start gap-3 rounded-2xl glass-panel p-3 pr-10"
    >
      <div className="text-[12px] text-white/85">{children}</div>
      <button
        onClick={() => {
          window.localStorage.setItem(storageKey, "1");
          if (ref.current) ref.current.style.display = "none";
        }}
        className="press absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/10"
        aria-label="Fermer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

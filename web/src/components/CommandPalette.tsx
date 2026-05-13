import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Service } from "@shared/types";
import { serviceUrl } from "@/lib/serviceUrl";
import { StatusGlyph } from "./StatusGlyph";

export function CommandPalette({
  open,
  onClose,
  services,
}: {
  open: boolean;
  onClose: () => void;
  services: Service[];
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return services.slice(0, 12);
    return services
      .map((s) => {
        const haystack = `${s.name} ${s.image} ${s.group ?? ""} ${s.description ?? ""}`.toLowerCase();
        const score = haystack.indexOf(needle);
        return { s, score };
      })
      .filter((m) => m.score >= 0)
      .sort((a, b) => a.score - b.score)
      .slice(0, 12)
      .map((m) => m.s);
  }, [q, services]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        const target = filtered[active];
        const url = target ? serviceUrl(target) : null;
        if (url) {
          window.open(url, "_blank", "noopener,noreferrer");
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, active, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[18vh]"
          onClick={onClose}
        >
          <div
            aria-hidden
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -4, opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl border hairline-strong bg-[var(--surface)]"
            style={{
              boxShadow: "0 24px 60px -16px rgba(0,0,0,0.45), 0 0 0 1px var(--line)",
            }}
          >
            <div className="flex items-center gap-3 border-b hairline px-4 py-3">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--accent)]">
                ⌘K
              </span>
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                placeholder="search containers, images, groups…"
                className="w-full bg-transparent font-mono text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none"
              />
              <span className="kbd">ESC</span>
            </div>

            <div className="max-h-[50vh] overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <div className="px-5 py-10 text-center font-mono text-[12px] text-[var(--ink-mute)]">
                  no matches for &quot;{q}&quot;
                </div>
              ) : (
                filtered.map((s, i) => {
                  const isActive = i === active;
                  return (
                    <a
                      key={s.id}
                      href={serviceUrl(s) ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      onMouseEnter={() => setActive(i)}
                      onClick={onClose}
                      className="flex items-center justify-between gap-4 px-5 py-3 transition-colors"
                      style={{
                        background: isActive ? "var(--accent-soft)" : "transparent",
                        borderLeft: isActive
                          ? "2px solid var(--accent)"
                          : "2px solid transparent",
                      }}
                    >
                      <div className="min-w-0">
                        <div
                          className="text-[14px] font-medium leading-tight"
                          style={{ color: isActive ? "var(--accent)" : "var(--ink)" }}
                        >
                          {s.name}
                        </div>
                        <div className="mt-1 truncate font-mono text-[11px] text-[var(--ink-mute)]">
                          {s.image}
                          <span className="text-[var(--ink-faint)]">:{s.imageTag}</span>
                          {s.primaryPort && (
                            <span className="text-[var(--ink-faint)]"> · :{s.primaryPort}</span>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0">
                        <StatusGlyph status={s.status} />
                      </div>
                    </a>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t hairline px-4 py-2">
              <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-faint)]">
                {filtered.length} result{filtered.length === 1 ? "" : "s"}
              </div>
              <div className="flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-faint)]">
                <span className="flex items-center gap-1">
                  <span className="kbd">↑</span>
                  <span className="kbd">↓</span>
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <span className="kbd">↩</span>
                  open
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

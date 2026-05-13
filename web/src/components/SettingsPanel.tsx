import { AnimatePresence, motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { useTheme } from "@/hooks/useTheme";
import type { Density, RefreshInterval, Settings } from "@/hooks/useSettings";

interface Props {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  update: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  reset: () => void;
  pinnedCount: number;
  clearPinned: () => void;
}

const REFRESH_OPTIONS: { id: RefreshInterval; label: string }[] = [
  { id: 5, label: "5 秒" },
  { id: 15, label: "15 秒" },
  { id: 30, label: "30 秒" },
  { id: 60, label: "1 分钟" },
  { id: 0, label: "暂停" },
];

const DENSITY_OPTIONS: { id: Density; label: string }[] = [
  { id: "cozy", label: "舒适" },
  { id: "compact", label: "紧凑" },
];

const THEME_OPTIONS: { id: "light" | "dark"; label: string }[] = [
  { id: "dark", label: "深色" },
  { id: "light", label: "浅色" },
];

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] items-start gap-4 border-b hairline px-5 py-4 last:border-b-0 sm:px-6">
      <div className="pt-0.5">
        <div className="text-[13px] font-medium text-[var(--ink)]">{label}</div>
        {hint && <div className="mt-1 font-mono text-[10.5px] text-[var(--ink-faint)]">{hint}</div>}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">{children}</div>
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border hairline px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors"
      style={{
        background: active ? "var(--accent-soft)" : "transparent",
        borderColor: active ? "var(--accent)" : "var(--line)",
        color: active ? "var(--accent)" : "var(--ink-mute)",
      }}
    >
      {children}
    </button>
  );
}

function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-5 w-9 items-center border hairline transition-colors"
      style={{
        background: checked ? "var(--accent-soft)" : "var(--surface)",
        borderColor: checked ? "var(--accent)" : "var(--line)",
      }}
    >
      <span
        className="block h-3 w-3 transition-transform"
        style={{
          background: checked ? "var(--accent)" : "var(--ink-mute)",
          transform: `translateX(${checked ? 18 : 4}px)`,
        }}
      />
    </button>
  );
}

export function SettingsPanel({
  open,
  onClose,
  settings,
  update,
  reset,
  pinnedCount,
  clearPinned,
}: Props) {
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          onClick={onClose}
        >
          <div aria-hidden className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

          <motion.div
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -4, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg border hairline-strong bg-[var(--bg)]"
            style={{ boxShadow: "0 24px 60px -16px rgba(0,0,0,0.45)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b hairline px-5 py-3 sm:px-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--accent)]">
                  Settings
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--ink-faint)]">
                  设置
                </span>
              </div>
              <span className="kbd">ESC</span>
            </div>

            {/* Body */}
            <div>
              <Row label="主题" hint="theme">
                {THEME_OPTIONS.map((o) => (
                  <Pill key={o.id} active={theme === o.id} onClick={() => setTheme(o.id)}>
                    {o.label}
                  </Pill>
                ))}
              </Row>

              <Row label="刷新间隔" hint="auto-refresh">
                {REFRESH_OPTIONS.map((o) => (
                  <Pill
                    key={o.id}
                    active={settings.refreshInterval === o.id}
                    onClick={() => update("refreshInterval", o.id)}
                  >
                    {o.label}
                  </Pill>
                ))}
              </Row>

              <Row label="显示隐藏的" hint="show hidden containers">
                <Switch
                  checked={settings.showHidden}
                  onChange={(v) => update("showHidden", v)}
                />
                <span className="ml-2 font-mono text-[11px] text-[var(--ink-mute)]">
                  {settings.showHidden ? "全部显示" : "隐藏数据库等后端"}
                </span>
              </Row>

              <Row label="密度" hint="row density">
                {DENSITY_OPTIONS.map((o) => (
                  <Pill
                    key={o.id}
                    active={settings.density === o.id}
                    onClick={() => update("density", o.id)}
                  >
                    {o.label}
                  </Pill>
                ))}
              </Row>

              {pinnedCount > 0 && (
                <Row label="置顶" hint={`${pinnedCount} pinned`}>
                  <button
                    type="button"
                    onClick={clearPinned}
                    className="border hairline px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-mute)] transition-colors hover:border-[var(--red)] hover:text-[var(--red)]"
                  >
                    清空 {pinnedCount}
                  </button>
                </Row>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t hairline px-5 py-2 sm:px-6">
              <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-faint)]">
                自动保存到本地
              </div>
              <button
                type="button"
                onClick={reset}
                className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-mute)] transition-colors hover:text-[var(--ink)]"
              >
                重置默认
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

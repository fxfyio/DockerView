import { useClock } from "@/hooks/useClock";
import { useTheme } from "@/hooks/useTheme";
import { pad2 } from "@/lib/format";
import type { HostInfo } from "@shared/types";

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "切换到浅色" : "切换到深色"}
      title={theme === "dark" ? "切换到浅色" : "切换到深色"}
      className="group inline-flex h-7 w-7 items-center justify-center border hairline text-[var(--ink-mute)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      {theme === "dark" ? (
        <svg viewBox="0 0 12 12" fill="none" className="h-3.5 w-3.5">
          <path d="M9.5 7.5A4 4 0 0 1 4.5 2.5 4 4 0 1 0 9.5 7.5Z" fill="currentColor" />
        </svg>
      ) : (
        <svg viewBox="0 0 12 12" fill="none" className="h-3.5 w-3.5">
          <circle cx="6" cy="6" r="2.4" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="1" strokeLinecap="round">
            <line x1="6" y1="0.5" x2="6" y2="2" />
            <line x1="6" y1="10" x2="6" y2="11.5" />
            <line x1="0.5" y1="6" x2="2" y2="6" />
            <line x1="10" y1="6" x2="11.5" y2="6" />
            <line x1="2" y1="2" x2="3" y2="3" />
            <line x1="9" y1="9" x2="10" y2="10" />
            <line x1="2" y1="10" x2="3" y2="9" />
            <line x1="9" y1="3" x2="10" y2="2" />
          </g>
        </svg>
      )}
    </button>
  );
}

function SettingsButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="打开设置"
      title="设置 (⌘,)"
      className="group inline-flex h-7 w-7 items-center justify-center border hairline text-[var(--ink-mute)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      <svg viewBox="0 0 14 14" fill="none" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="1.2">
        <circle cx="7" cy="7" r="2" />
        <path d="M7 1v1.5M7 11.5V13M1 7h1.5M11.5 7H13M2.6 2.6l1.1 1.1M10.3 10.3l1.1 1.1M2.6 11.4l1.1-1.1M10.3 3.7l1.1-1.1" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export function Masthead({
  host,
  source,
  onOpenSettings,
}: {
  host: HostInfo;
  source: "docker" | "mock";
  onOpenSettings: () => void;
}) {
  const now = useClock();
  const d = new Date(now);
  const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;

  return (
    <header className="sticky top-0 z-30 border-b hairline bg-[var(--bg)]/90 backdrop-blur-md">
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-6 px-5 py-3 sm:px-8">
        {/* Left: brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-6 w-6 items-center justify-center border hairline-strong bg-[var(--surface)]">
            <span className="block h-2.5 w-2.5 bg-[var(--accent)]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[12.5px] font-semibold uppercase tracking-[0.18em] text-[var(--ink)]">
              Dockerview
            </span>
            <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--ink-faint)] sm:inline">
              v0.2
            </span>
          </div>
        </div>

        {/* Center: source + host */}
        <div className="hidden items-center justify-center gap-3 lg:flex">
          <span
            className="inline-flex items-center gap-1.5 border hairline px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-wider"
            style={{
              borderColor: source === "docker" ? "var(--green)" : "var(--amber)",
              color: source === "docker" ? "var(--green)" : "var(--amber)",
            }}
          >
            <span className="dot live" style={{ width: 5, height: 5 }} />
            {source === "docker" ? "Live" : "Mock"}
          </span>
          <span className="font-mono text-[11px] text-[var(--ink-mute)]">
            {host.name}
            <span className="mx-1.5 text-[var(--ink-fade)]">/</span>
            {host.os.split(" ")[0].toLowerCase()}
            <span className="mx-1.5 text-[var(--ink-fade)]">/</span>
            {host.arch}
          </span>
        </div>

        {/* Right: time + buttons */}
        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[12px] tabular-nums text-[var(--ink-mute)] sm:inline">
            {time}
          </span>
          <ThemeToggle />
          <SettingsButton onOpen={onOpenSettings} />
        </div>
      </div>
    </header>
  );
}

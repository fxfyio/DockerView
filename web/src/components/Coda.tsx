import type { HostInfo } from "@shared/types";

export function Coda({ host, fetchedAt }: { host: HostInfo; fetchedAt: number }) {
  const stamp = new Date(fetchedAt).toLocaleTimeString("en-GB", { hour12: false });
  return (
    <footer className="relative border-t hairline px-5 py-4 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] tabular-nums text-[var(--ink-faint)]">
        <div className="flex items-center gap-3">
          <span className="dot live" style={{ background: "var(--green)", color: "var(--green)", width: 5, height: 5 }} />
          <span>last sync {stamp}</span>
          <span className="text-[var(--ink-fade)]">·</span>
          <span>docker {host.dockerVersion}</span>
          <span className="text-[var(--ink-fade)]">·</span>
          <span>kernel {host.kernelVersion.split("-")[0]}</span>
        </div>
        <div className="flex items-center gap-2 text-[var(--ink-mute)]">
          press <span className="kbd">⌘</span><span className="kbd">K</span> to search
        </div>
      </div>
    </footer>
  );
}

import { formatBytes } from "@/lib/format";
import type { HostInfo, Service } from "@shared/types";

function Stat({
  label,
  value,
  sublabel,
  accent,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  accent?: string;
}) {
  return (
    <div className="flex flex-col gap-3 px-5 py-6 sm:px-8 sm:py-7">
      <div className="label">{label}</div>
      <div
        className="num text-[44px] font-light leading-none sm:text-[56px]"
        style={{ color: accent ?? "var(--ink)" }}
      >
        {value}
      </div>
      {sublabel && (
        <div className="font-mono text-[11px] tabular-nums text-[var(--ink-mute)]">
          {sublabel}
        </div>
      )}
    </div>
  );
}

export function Telemetry({ host, services }: { host: HostInfo; services: Service[] }) {
  const total = services.length;
  const running = services.filter((s) => s.status === "running").length;
  const ailing = services.filter((s) => s.status === "unhealthy").length;
  const stopped = total - running - ailing;
  const groups = new Set(services.map((s) => s.group).filter(Boolean)).size;

  return (
    <section className="relative">
      {/* Headline */}
      <div className="border-b hairline px-5 pt-10 pb-7 sm:px-8 sm:pt-14 sm:pb-9">
        <div className="label">Overview</div>
        <h1 className="mt-3 text-[34px] font-medium leading-[1.05] tracking-[-0.02em] text-[var(--ink)] sm:text-[44px]">
          Container console.
        </h1>
        <p className="mt-3 max-w-xl font-han text-[14px] leading-relaxed text-[var(--ink-mute)]">
          家庭服务器上所有 Docker 容器的实时索引。点击任意正在运行的服务直接打开。
        </p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 divide-x divide-y hairline border-b sm:grid-cols-5 sm:divide-y-0">
        <Stat label="Total" value={total.toString().padStart(2, "0")} sublabel="containers" />
        <Stat
          label="Running"
          value={running.toString().padStart(2, "0")}
          sublabel={`${Math.round((running / Math.max(total, 1)) * 100)}% online`}
          accent="var(--green)"
        />
        <Stat
          label="Unhealthy"
          value={ailing.toString().padStart(2, "0")}
          sublabel={ailing ? "needs review" : "all clear"}
          accent={ailing ? "var(--red)" : undefined}
        />
        <Stat
          label="Stopped"
          value={stopped.toString().padStart(2, "0")}
          sublabel="not running"
        />
        <Stat
          label="Memory"
          value={formatBytes(host.totalMemoryBytes)}
          sublabel={`${host.ncpu} cores · ${groups} stacks`}
        />
      </div>
    </section>
  );
}

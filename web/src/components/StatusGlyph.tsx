import type { ServiceStatus } from "@shared/types";

const COLORS: Record<ServiceStatus, string> = {
  running: "var(--green)",
  stopped: "var(--gray)",
  paused: "var(--amber)",
  restarting: "var(--amber)",
  unhealthy: "var(--red)",
  created: "var(--gray)",
};

const LABELS: Record<ServiceStatus, string> = {
  running: "running",
  stopped: "stopped",
  paused: "paused",
  restarting: "restarting",
  unhealthy: "unhealthy",
  created: "created",
};

const ZH: Record<ServiceStatus, string> = {
  running: "在线",
  stopped: "离线",
  paused: "暂停",
  restarting: "重启",
  unhealthy: "异常",
  created: "待启",
};

export function StatusGlyph({ status, locale = "en" }: { status: ServiceStatus; locale?: "en" | "zh" }) {
  const color = COLORS[status];
  const label = locale === "zh" ? ZH[status] : LABELS[status];
  const live = status === "running" || status === "restarting";
  return (
    <span className="inline-flex items-center gap-2" style={{ color }}>
      <span className={`dot${live ? " live" : ""}`} />
      <span className="font-mono text-[10.5px] uppercase tracking-[0.12em]">{label}</span>
    </span>
  );
}

import { useState } from "react";
import type { Service, ServiceStatus } from "@shared/types";
import type { Density, ViewMode } from "@/hooks/useSettings";
import { ServiceRow } from "./ServiceRow";
import { ServiceCard } from "./ServiceCard";

type Filter = "all" | "running" | "issues" | "stopped";

const FILTERS: { id: Filter; label: string; match: (s: Service["status"]) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "running", label: "Running", match: (s) => s === "running" },
  { id: "issues", label: "Issues", match: (s) => s === "unhealthy" || s === "restarting" },
  { id: "stopped", label: "Stopped", match: (s) => s === "stopped" || s === "paused" || s === "created" },
];

function count(services: Service[], match: (s: ServiceStatus) => boolean) {
  return services.filter((svc) => match(svc.status)).length;
}

function ListIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" className="h-3.5 w-3.5">
      <line x1="2" y1="3.5" x2="12" y2="3.5" />
      <line x1="2" y1="7" x2="12" y2="7" />
      <line x1="2" y1="10.5" x2="12" y2="10.5" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" className="h-3.5 w-3.5">
      <rect x="2" y="2" width="4" height="4" />
      <rect x="8" y="2" width="4" height="4" />
      <rect x="2" y="8" width="4" height="4" />
      <rect x="8" y="8" width="4" height="4" />
    </svg>
  );
}

function ViewToggle({ mode, onChange }: { mode: ViewMode; onChange: (m: ViewMode) => void }) {
  const Btn = ({ id, children, label }: { id: ViewMode; children: React.ReactNode; label: string }) => {
    const active = id === mode;
    return (
      <button
        type="button"
        onClick={() => onChange(id)}
        title={label}
        aria-label={label}
        className="flex h-7 w-7 items-center justify-center transition-colors"
        style={{
          color: active ? "var(--accent)" : "var(--ink-mute)",
          background: active ? "var(--surface)" : "transparent",
          borderRight: id === "list" ? "1px solid var(--line)" : "none",
        }}
      >
        {children}
      </button>
    );
  };
  return (
    <div className="flex items-center border hairline">
      <Btn id="list" label="列表视图">
        <ListIcon />
      </Btn>
      <Btn id="grid" label="宫格视图">
        <GridIcon />
      </Btn>
    </div>
  );
}

export function ServiceList({
  services,
  pinned,
  onTogglePin,
  density,
  showHidden,
  viewMode,
  onChangeViewMode,
}: {
  services: Service[];
  pinned: Set<string>;
  onTogglePin: (name: string) => void;
  density: Density;
  showHidden: boolean;
  viewMode: ViewMode;
  onChangeViewMode: (m: ViewMode) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const visible = showHidden
    ? services
    : services.filter((s) => !s.hidden || pinned.has(s.name));

  const filtered = visible.filter((s) => {
    const f = FILTERS.find((x) => x.id === filter)!;
    if (!f.match(s.status)) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.image.toLowerCase().includes(q) ||
      (s.group ?? "").toLowerCase().includes(q) ||
      (s.description ?? "").toLowerCase().includes(q)
    );
  });

  const pinnedRows = filtered.filter((s) => pinned.has(s.name));
  const regularRows = filtered.filter((s) => !pinned.has(s.name));

  const isGrid = viewMode === "grid";

  return (
    <section className="relative">
      {/* Toolbar */}
      <div className="sticky top-[49px] z-20 flex flex-wrap items-center gap-3 border-b hairline bg-[var(--bg)]/95 px-5 py-3 backdrop-blur-md sm:px-8">
        <div className="label">Containers</div>

        <div className="flex items-center border hairline">
          {FILTERS.map((f) => {
            const active = f.id === filter;
            const n = count(visible, f.match);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className="group relative flex items-baseline gap-1.5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors"
                style={{
                  color: active ? "var(--ink)" : "var(--ink-mute)",
                  background: active ? "var(--surface)" : "transparent",
                  borderRight: f.id === FILTERS[FILTERS.length - 1].id ? "none" : "1px solid var(--line)",
                }}
              >
                <span>{f.label}</span>
                <span
                  className="font-mono text-[10px] tabular-nums"
                  style={{ color: active ? "var(--accent)" : "var(--ink-faint)" }}
                >
                  {n.toString().padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="filter…"
            className="h-7 w-44 border hairline bg-transparent px-2.5 font-mono text-[11.5px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none focus:border-[var(--accent)]"
          />
          <ViewToggle mode={viewMode} onChange={onChangeViewMode} />
          <span className="hidden items-center gap-1 sm:flex">
            <span className="kbd">⌘</span>
            <span className="kbd">K</span>
          </span>
        </div>
      </div>

      {/* Pinned section */}
      {pinnedRows.length > 0 && (
        <>
          <div className="sticky top-[97px] z-10 flex items-center gap-3 border-b hairline bg-[var(--bg)]/95 px-5 py-1.5 backdrop-blur-md sm:px-8">
            <span className="label" style={{ color: "var(--accent)" }}>Pinned · 置顶</span>
            <span className="font-mono text-[10px] tabular-nums text-[var(--ink-faint)]">
              {pinnedRows.length.toString().padStart(2, "0")}
            </span>
          </div>
          {isGrid ? (
            <div
              className="card-grid"
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}
            >
              {pinnedRows.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  pinned
                  onTogglePin={() => onTogglePin(service.name)}
                  density={density}
                />
              ))}
            </div>
          ) : (
            pinnedRows.map((service, i) => (
              <ServiceRow
                key={service.id}
                service={service}
                index={services.findIndex((s) => s.id === service.id)}
                displayIndex={i}
                pinned
                onTogglePin={() => onTogglePin(service.name)}
                density={density}
              />
            ))
          )}
        </>
      )}

      {/* Column header (list mode + regular section only) */}
      {!isGrid && regularRows.length > 0 && (
        <div className="hidden grid-cols-[2rem_3rem_minmax(0,2.4fr)_minmax(0,1.6fr)_8rem_6rem_8rem_2rem] gap-x-4 border-b hairline px-5 py-2 sm:grid sm:px-8">
          <div />
          <div className="label">#</div>
          <div className="label">Name</div>
          <div className="label">Image</div>
          <div className="label">Port</div>
          <div className="label">Uptime</div>
          <div className="label">Status</div>
          <div />
        </div>
      )}

      {/* Body */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 border-b hairline px-5 py-20 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--ink-faint)]">
            no matches
          </p>
          <p className="font-han text-[13px] text-[var(--ink-mute)]">
            没有匹配当前筛选与搜索的容器。
          </p>
        </div>
      ) : isGrid ? (
        <div
          className="card-grid"
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}
        >
          {regularRows.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              pinned={false}
              onTogglePin={() => onTogglePin(service.name)}
              density={density}
            />
          ))}
        </div>
      ) : (
        regularRows.map((service, i) => (
          <ServiceRow
            key={service.id}
            service={service}
            index={services.findIndex((s) => s.id === service.id)}
            displayIndex={pinnedRows.length + i}
            pinned={false}
            onTogglePin={() => onTogglePin(service.name)}
            density={density}
          />
        ))
      )}
    </section>
  );
}

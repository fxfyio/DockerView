import { useState } from "react";
import type { Service } from "@shared/types";
import { serviceUrl } from "@/lib/serviceUrl";
import { StatusGlyph } from "./StatusGlyph";

function PinIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className="h-3.5 w-3.5">
      <path
        d="M7 1.2 L8.6 4.4 L12 4.9 L9.6 7.3 L10.1 10.7 L7 9.2 L3.9 10.7 L4.4 7.3 L2 4.9 L5.4 4.4 Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ServiceRow({
  service,
  displayIndex,
  pinned,
  onTogglePin,
  density,
}: {
  service: Service;
  index: number;
  displayIndex: number;
  pinned: boolean;
  onTogglePin: () => void;
  density: "cozy" | "compact";
}) {
  const [hover, setHover] = useState(false);
  const url = serviceUrl(service);
  const clickable = !!url && service.status === "running";
  const num = (displayIndex + 1).toString().padStart(2, "0");
  const compact = density === "compact";
  const py = compact ? "py-2" : "py-3";

  const Inner = (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`group relative grid grid-cols-[2rem_minmax(0,1fr)_auto] items-start gap-x-3 px-5 ${py} sm:grid-cols-[2rem_3rem_minmax(0,2.4fr)_minmax(0,1.6fr)_8rem_6rem_8rem_2rem] sm:items-center sm:gap-x-4 sm:px-8`}
      style={{
        background: hover ? "var(--surface)" : "transparent",
        transition: "background-color 0.18s ease",
      }}
    >
      {/* Hover accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 h-full"
        style={{
          width: "2px",
          background: pinned ? "var(--accent)" : "var(--accent)",
          opacity: pinned ? 0.5 : (hover && clickable ? 1 : 0),
          transition: "opacity 0.18s ease",
        }}
      />

      {/* Pin button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onTogglePin();
        }}
        aria-label={pinned ? "取消置顶" : "置顶"}
        title={pinned ? "取消置顶" : "置顶"}
        className="flex h-7 w-7 items-center justify-center transition-colors"
        style={{
          color: pinned ? "var(--accent)" : (hover ? "var(--ink-mute)" : "var(--ink-fade)"),
        }}
      >
        <PinIcon filled={pinned} />
      </button>

      {/* Number */}
      <div className="hidden font-mono text-[11px] tabular-nums text-[var(--ink-faint)] sm:block">{num}</div>

      {/* Name + description */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3
            className="truncate text-[15px] font-medium leading-tight transition-colors duration-150"
            style={{ color: hover && clickable ? "var(--accent)" : "var(--ink)" }}
          >
            {service.name}
          </h3>
          {service.group && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-faint)]">
              /{service.group}
            </span>
          )}
        </div>
        {!compact && service.description && (
          <p className="mt-1 truncate font-han text-[12px] text-[var(--ink-mute)] sm:max-w-md">
            {service.description}
          </p>
        )}
      </div>

      {/* Image (sm+) */}
      <div className="hidden min-w-0 sm:block">
        <div className="truncate font-mono text-[11.5px] text-[var(--ink-mute)]">
          {service.image}
          <span className="text-[var(--ink-faint)]">:{service.imageTag}</span>
        </div>
        {!compact && service.networks.length > 0 && (
          <div className="mt-0.5 truncate font-mono text-[10px] text-[var(--ink-faint)]">
            {service.networks.slice(0, 2).join(" · ")}
          </div>
        )}
      </div>

      {/* Port (sm+) */}
      <div className="hidden font-mono text-[11.5px] tabular-nums text-[var(--ink-mute)] sm:block">
        {service.primaryPort ? (
          <>
            <span className="text-[var(--ink-faint)]">:</span>
            <span className="text-[var(--ink)]">{service.primaryPort}</span>
            {service.ports.filter((p) => p.host).length > 1 && (
              <span className="ml-1 text-[var(--ink-faint)]">
                +{service.ports.filter((p) => p.host).length - 1}
              </span>
            )}
          </>
        ) : (
          <span className="text-[var(--ink-faint)]">—</span>
        )}
      </div>

      {/* Uptime (sm+) */}
      <div className="hidden font-mono text-[11.5px] tabular-nums text-[var(--ink-mute)] sm:block">
        {service.uptime ?? <span className="text-[var(--ink-faint)]">—</span>}
      </div>

      {/* Status (sm+) */}
      <div className="hidden sm:block">
        <StatusGlyph status={service.status} />
      </div>

      {/* Mobile metadata strip */}
      <div className="col-span-3 mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] text-[var(--ink-mute)] sm:hidden">
        <span>{service.image}<span className="text-[var(--ink-faint)]">:{service.imageTag}</span></span>
        {service.primaryPort && <span className="text-[var(--ink-faint)]">·</span>}
        {service.primaryPort && <span>:{service.primaryPort}</span>}
        {service.uptime && <span className="text-[var(--ink-faint)]">·</span>}
        {service.uptime && <span>{service.uptime}</span>}
        <span className="ml-auto"><StatusGlyph status={service.status} /></span>
      </div>

      {/* Arrow */}
      <div className="hidden justify-end font-mono text-[14px] text-[var(--ink-faint)] sm:flex">
        <span
          className="transition-all duration-200"
          style={{
            color: hover && clickable ? "var(--accent)" : "var(--ink-faint)",
            transform: hover && clickable ? "translateX(3px)" : "translateX(0)",
            opacity: clickable ? 1 : 0.4,
          }}
        >
          →
        </span>
      </div>
    </div>
  );

  return (
    <div className="border-b hairline">
      {clickable ? (
        <a href={url!} target="_blank" rel="noreferrer" className="block">
          {Inner}
        </a>
      ) : (
        Inner
      )}
    </div>
  );
}

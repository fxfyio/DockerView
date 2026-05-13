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

export function ServiceCard({
  service,
  pinned,
  onTogglePin,
  density,
}: {
  service: Service;
  pinned: boolean;
  onTogglePin: () => void;
  density: "cozy" | "compact";
}) {
  const [hover, setHover] = useState(false);
  const url = serviceUrl(service);
  const clickable = !!url && service.status === "running";
  const compact = density === "compact";

  const Inner = (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`group relative flex h-full flex-col bg-[var(--bg)] ${compact ? "p-4" : "p-5"} transition-colors`}
      style={{
        background: hover ? "var(--surface)" : "var(--bg)",
      }}
    >
      {/* Top accent — appears on hover or when pinned */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 h-[2px]"
        style={{
          width: "100%",
          background: "var(--accent)",
          opacity: pinned ? 0.5 : (hover && clickable ? 1 : 0),
          transition: "opacity 0.18s ease",
        }}
      />

      {/* Top row: pin + status */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTogglePin();
          }}
          aria-label={pinned ? "取消置顶" : "置顶"}
          title={pinned ? "取消置顶" : "置顶"}
          className="flex h-6 w-6 items-center justify-center transition-colors"
          style={{
            color: pinned ? "var(--accent)" : (hover ? "var(--ink-mute)" : "var(--ink-fade)"),
          }}
        >
          <PinIcon filled={pinned} />
        </button>
        <StatusGlyph status={service.status} />
      </div>

      {/* Body: name + group + description */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <h3
            className="truncate text-[16px] font-medium leading-tight transition-colors duration-150"
            style={{ color: hover && clickable ? "var(--accent)" : "var(--ink)" }}
          >
            {service.name}
          </h3>
        </div>
        {service.group && (
          <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[var(--ink-faint)]">
            /{service.group}
          </div>
        )}
        {!compact && service.description && (
          <p className="mt-3 line-clamp-2 font-han text-[12.5px] leading-relaxed text-[var(--ink-mute)]">
            {service.description}
          </p>
        )}
      </div>

      {/* Footer: image + meta */}
      <div className="mt-4 border-t hairline pt-3">
        <div className="truncate font-mono text-[11px] text-[var(--ink-mute)]">
          {service.image}
          <span className="text-[var(--ink-faint)]">:{service.imageTag}</span>
        </div>
        <div className="mt-1 flex items-center justify-between font-mono text-[10.5px] tabular-nums text-[var(--ink-faint)]">
          <span>
            {service.primaryPort ? (
              <>
                <span className="text-[var(--ink-faint)]">:</span>
                <span className="text-[var(--ink-mute)]">{service.primaryPort}</span>
                {service.ports.filter((p) => p.host).length > 1 && (
                  <span className="ml-1">+{service.ports.filter((p) => p.host).length - 1}</span>
                )}
              </>
            ) : (
              "—"
            )}
            {service.uptime && <span className="ml-3">{service.uptime}</span>}
          </span>
          <span
            className="font-mono text-[14px] transition-all duration-200"
            style={{
              color: hover && clickable ? "var(--accent)" : "transparent",
              transform: hover && clickable ? "translateX(2px)" : "translateX(-2px)",
            }}
          >
            →
          </span>
        </div>
      </div>
    </div>
  );

  return clickable ? (
    <a href={url!} target="_blank" rel="noreferrer" className="block h-full">
      {Inner}
    </a>
  ) : (
    Inner
  );
}

"use client";

import type { ReactNode } from "react";

type PanelProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function cn(...items: Array<string | false | null | undefined>) {
  return items.filter(Boolean).join(" ");
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: PanelProps) {
  return (
    <section className={cn("soft-panel rounded-[28px] p-5", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-base-content">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm text-base-content/60">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function MetricTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="metric-card">
      <p className="text-sm text-base-content/55">{label}</p>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-base-content">
        {value}
      </p>
      {hint ? <p className="mt-2 text-xs text-base-content/45">{hint}</p> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-dashed border-base-300/80 bg-base-100/40 p-8 text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm text-base-content/60">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function SpinnerBlock({ label }: { label: string }) {
  return (
    <div className="flex min-h-60 items-center justify-center">
      <div className="flex items-center gap-3 text-base-content/65">
        <span className="loading loading-spinner loading-md" />
        <span>{label}</span>
      </div>
    </div>
  );
}

export function OverlayModal({
  open,
  title,
  children,
  footer,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/45 p-4 backdrop-blur-sm">
      <div className="panel-surface max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-[28px]">
        <div className="flex items-center justify-between border-b border-base-300/60 px-5 py-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm rounded-full"
            onClick={onClose}
          >
            关闭
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-5 py-5">{children}</div>
        {footer ? (
          <div className="border-t border-base-300/60 px-5 py-4">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}

export function MiniTrendChart({
  values,
}: {
  values: number[];
}) {
  if (values.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-[24px] bg-base-100/40 text-sm text-base-content/50">
        暂无趋势数据
      </div>
    );
  }

  const max = Math.max(...values, 1);
  const width = 640;
  const height = 180;
  const step = values.length > 1 ? width / (values.length - 1) : width;

  const points = values.map((value, index) => {
    const x = index * step;
    const y = height - (value / max) * (height - 24) - 12;
    return { x, y };
  });

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${points.at(-1)?.x ?? 0} ${height} L ${points[0]?.x ?? 0} ${height} Z`;

  return (
    <div className="rounded-[24px] bg-base-100/40 p-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-44 w-full overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="trend-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--color-info)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {Array.from({ length: 4 }).map((_, index) => {
          const y = 24 + ((height - 48) / 3) * index;
          return (
            <line
              key={y}
              x1="0"
              x2={width}
              y1={y}
              y2={y}
              stroke="rgba(148,163,184,0.16)"
              strokeDasharray="6 8"
            />
          );
        })}
        <path d={areaPath} fill="url(#trend-fill)" />
        <path
          d={linePath}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((point) => (
          <circle
            key={`${point.x}-${point.y}`}
            cx={point.x}
            cy={point.y}
            r="4.5"
            fill="var(--color-info)"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="2"
          />
        ))}
      </svg>
    </div>
  );
}

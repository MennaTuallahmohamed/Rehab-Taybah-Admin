'use client';

import { useId, useMemo, useState } from 'react';
import type { MonthlyPoint } from '@/lib/dashboard-types';
import { compactSAR, formatInt } from '@/lib/utils';

/* ---------------------------------- Sparkline --------------------------------- */

export function Sparkline({
  values,
  className,
  tone = 'var(--color-accent)',
}: {
  values: number[];
  className?: string;
  tone?: string;
}) {
  const id = useId().replace(/:/g, '');
  const w = 120;
  const h = 38;
  const pad = 3;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(values.length - 1, 1);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return { x, y };
  });
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const area = `${line} L${w - pad} ${h} L${pad} ${h} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true" style={{ color: tone }}>
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.3" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${id})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {last && <circle cx={last.x} cy={last.y} r="2.6" fill="currentColor" />}
    </svg>
  );
}

/* --------------------------------- Donut ring --------------------------------- */

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function Donut({
  slices,
  size = 184,
  thickness = 18,
  centerLabel = 'الإجمالي',
  centerValue,
}: {
  slices: DonutSlice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-muted)" strokeWidth={thickness} />
        {total > 0 &&
          slices.map((s) => {
            if (s.value <= 0) return null;
            const len = (s.value / total) * c;
            const dash = Math.max(0, len - 3);
            const el = (
              <circle
                key={s.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={thickness}
                strokeLinecap="round"
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={-offset}
                className="transition-[stroke-dasharray] duration-700"
              />
            );
            offset += len;
            return el;
          })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-[0.72rem] font-bold text-ink-soft">{centerLabel}</p>
          <p className="text-2xl font-extrabold tabular-nums">{centerValue ?? formatInt(total)}</p>
        </div>
      </div>
      <span className="sr-only">
        {slices.map((s) => `${s.label}: ${s.value}`).join('، ')}
      </span>
    </div>
  );
}

/* -------------------------------- Progress ring ------------------------------- */

export function ProgressRing({
  value,
  size = 96,
  thickness = 9,
  label,
  caption,
}: {
  value: number;
  size?: number;
  thickness?: number;
  label?: string;
  caption?: string;
}) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-muted)" strokeWidth={thickness} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ring-gradient)"
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={`${(safe / 100) * c} ${c}`}
          className="transition-[stroke-dasharray] duration-700"
        />
        <defs>
          <linearGradient id="ring-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c5a46d" />
            <stop offset="100%" stopColor="#39785d" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-lg font-extrabold tabular-nums">{label ?? `${safe}%`}</p>
          {caption && <p className="text-[0.65rem] text-ink-soft">{caption}</p>}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Area chart --------------------------------- */

function smoothPath(points: Array<{ x: number; y: number }>): string {
  return points.reduce((acc, p, i, arr) => {
    if (i === 0) return `M${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    const prev = arr[i - 1];
    const cx = ((prev.x + p.x) / 2).toFixed(1);
    return `${acc} C${cx},${prev.y.toFixed(1)} ${cx},${p.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }, '');
}

export function AreaChart({
  labels,
  values,
  height = 250,
  format = formatInt,
  tone = '#39785d',
}: {
  labels: string[];
  values: number[];
  height?: number;
  format?: (n: number) => string;
  tone?: string;
}) {
  const id = useId().replace(/:/g, '');
  const [hover, setHover] = useState<number | null>(null);
  const w = 660;
  const h = height;
  const pad = { top: 24, right: 12, bottom: 34, left: 58 };
  const max = Math.max(...values, 1);
  const ceiling = Math.max(10, Math.ceil(max / 10) * 10);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => ceiling * t);
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;
  const points = values.map((v, i) => ({
    x: pad.left + (i * innerW) / Math.max(values.length - 1, 1),
    y: pad.top + innerH - (v / ceiling) * innerH,
    value: v,
  }));
  const line = smoothPath(points);
  const area = points.length ? `${line} L${(pad.left + innerW).toFixed(1)},${(pad.top + innerH).toFixed(1)} L${pad.left},${(pad.top + innerH).toFixed(1)} Z` : '';
  const active = hover === null ? null : points[hover];
  const tooltipW = 118;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="رسم بياني خطي">
        <defs>
          <linearGradient id={`area-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tone} stopOpacity="0.28" />
            <stop offset="100%" stopColor={tone} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {ticks.map((t, i) => {
          const y = pad.top + innerH - (t / ceiling) * innerH;
          return (
            <g key={i}>
              <line x1={pad.left} x2={w - pad.right} y1={y} y2={y} stroke="var(--color-line)" strokeDasharray={i === 0 ? undefined : '4 6'} />
              <text x={pad.left - 10} y={y + 4} textAnchor="end" fontSize="11" fill="var(--color-ink-soft)" className="tabular-nums">
                {format(t)}
              </text>
            </g>
          );
        })}
        {area && <path d={area} fill={`url(#area-${id})`} />}
        {line && <path d={line} fill="none" stroke={tone} strokeWidth="2.6" strokeLinecap="round" />}
        {points.map((p, i) => (
          <g key={i}>
            <rect
              x={p.x - innerW / Math.max(values.length, 1) / 2}
              y={pad.top}
              width={innerW / Math.max(values.length, 1)}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
            <text x={p.x} y={h - 10} textAnchor="middle" fontSize="10.5" fill="var(--color-ink-soft)">
              {labels[i]}
            </text>
            {(hover === i || (hover === null && i === points.length - 1)) && (
              <circle cx={p.x} cy={p.y} r="4.5" fill={tone} stroke="var(--color-surface)" strokeWidth="2.5" />
            )}
          </g>
        ))}
        {active && (
          <g pointerEvents="none">
            <line x1={active.x} x2={active.x} y1={pad.top} y2={pad.top + innerH} stroke={tone} strokeOpacity="0.35" strokeDasharray="3 4" />
            <rect
              x={Math.min(Math.max(active.x - tooltipW / 2, pad.left), w - pad.right - tooltipW)}
              y={Math.max(active.y - 44, 2)}
              width={tooltipW}
              height={32}
              rx={9}
              fill="var(--color-pine)"
              opacity="0.95"
            />
            <text
              x={Math.min(Math.max(active.x, pad.left + tooltipW / 2), w - pad.right - tooltipW / 2)}
              y={Math.max(active.y - 23, 23)}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="var(--color-gold-soft)"
            >
              {labels[hover ?? 0]} · {format(active.value)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

/* -------------------------------- Combo chart --------------------------------- */

export function ComboChart({ data, height = 280 }: { data: MonthlyPoint[]; height?: number }) {
  const id = useId().replace(/:/g, '');
  const [hover, setHover] = useState<number | null>(null);
  const w = 700;
  const h = height;
  const pad = { top: 26, right: 12, bottom: 36, left: 58 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const maxBookings = Math.max(...data.map((d) => d.bookings), 1);
  const revCeiling = Math.max(1000, Math.ceil(maxRevenue / 1000) * 1000);
  const bookCeiling = Math.max(5, Math.ceil(maxBookings / 5) * 5);
  const slot = innerW / Math.max(data.length, 1);
  const barW = Math.min(34, slot * 0.46);
  const points = data.map((d, i) => ({
    x: pad.left + slot * i + slot / 2,
    y: pad.top + innerH - (d.revenue / revCeiling) * innerH,
  }));
  const line = smoothPath(points);
  const ticks = [0, 0.5, 1];
  const active = hover === null ? null : { ...data[hover], ...points[hover] };

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center gap-4 text-[0.78rem] font-bold text-ink-soft">
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#39785d]" /> الإيرادات</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#c5a46d]" /> الحجوزات</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="الإيرادات والحجوزات شهريًا">
        <defs>
          <linearGradient id={`combo-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#39785d" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#39785d" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {ticks.map((t, i) => {
          const y = pad.top + innerH - t * innerH;
          return (
            <g key={i}>
              <line x1={pad.left} x2={w - pad.right} y1={y} y2={y} stroke="var(--color-line)" strokeDasharray={t === 0 ? undefined : '4 6'} />
              <text x={pad.left - 9} y={y + 4} textAnchor="end" fontSize="10.5" fill="var(--color-ink-soft)">
                {compactSAR(revCeiling * t).replace(' ر.س', '')}
              </text>
              <text x={w - pad.right + 8} y={y + 4} textAnchor="start" fontSize="10.5" fill="var(--color-ink-soft)">
                {Math.round(bookCeiling * t)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const barH = (d.bookings / bookCeiling) * innerH;
          const x = pad.left + slot * i + slot / 2 - barW / 2;
          const y = pad.top + innerH - barH;
          return (
            <g key={d.month}>
              <rect x={x} y={y} width={barW} height={Math.max(barH, 2)} rx={5} fill="#c5a46d" opacity={hover === null || hover === i ? 0.92 : 0.35} />
              <rect
                x={pad.left + slot * i}
                y={pad.top}
                width={slot}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
              <text x={pad.left + slot * i + slot / 2} y={h - 10} textAnchor="middle" fontSize="10.5" fill="var(--color-ink-soft)">
                {d.label}
              </text>
            </g>
          );
        })}
        <path d={`${line} L${points[points.length - 1]?.x ?? 0},${pad.top + innerH} L${points[0]?.x ?? 0},${pad.top + innerH} Z`} fill={`url(#combo-${id})`} />
        <path d={line} fill="none" stroke="#39785d" strokeWidth="2.6" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={hover === i ? 5 : 3} fill="#39785d" stroke="var(--color-surface)" strokeWidth="2" />
        ))}
        {active && (
          <g pointerEvents="none">
            <line x1={active.x} x2={active.x} y1={pad.top} y2={pad.top + innerH} stroke="#39785d" strokeOpacity="0.3" strokeDasharray="3 4" />
            <rect x={Math.min(Math.max(active.x - 70, 2), w - 142)} y={2} width={140} height={38} rx={9} fill="var(--color-pine)" opacity="0.96" />
            <text x={Math.min(Math.max(active.x, 72), w - 72)} y={18} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-gold-soft)">
              {active.label}
            </text>
            <text x={Math.min(Math.max(active.x, 72), w - 72)} y={32} textAnchor="middle" fontSize="10.5" fill="#e8dfcf">
              {compactSAR(active.revenue)} · {formatInt(active.bookings)} حجز
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

/* ------------------------------- Horizontal bars ------------------------------ */

export function BarList({
  items,
  format = formatInt,
}: {
  items: Array<{ label: string; value: number; hint?: string; color?: string }>;
  format?: (n: number) => string;
}) {
  const max = useMemo(() => Math.max(...items.map((i) => i.value), 1), [items]);
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[0.86rem]">
            <span className="font-bold">{item.label}</span>
            <span className="shrink-0 tabular-nums text-ink-soft">{item.hint ?? format(item.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full transition-[width] duration-700"
              style={{ width: `${Math.max(4, (item.value / max) * 100)}%`, background: item.color ?? 'linear-gradient(90deg,#39785d,#c5a46d)' }}
            />
          </div>
        </li>
      ))}
      {items.length === 0 && <li className="py-6 text-center text-sm text-ink-soft">لا توجد بيانات كافية بعد.</li>}
    </ul>
  );
}

/** Shared client/server helpers: numbers, dates, CSV and tiny UI utilities. */

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

const AR_NUM = new Intl.NumberFormat('ar-SA-u-nu-latn');

export function formatInt(value: unknown): string {
  const n = Number(value);
  return Number.isFinite(n) ? AR_NUM.format(n) : '0';
}

export function formatSAR(value: unknown): string {
  const n = Number(value);
  return `${AR_NUM.format(Number.isFinite(n) ? Math.round(n) : 0)} ر.س`;
}

export function compactSAR(value: unknown): string {
  const n = Number(value);
  if (!Number.isFinite(n) || n === 0) return '0 ر.س';
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)} م ر.س`;
  if (abs >= 10_000) return `${Math.round(n / 1000)} ألف ر.س`;
  return formatSAR(n);
}

export function percent(value: number, total: number): number {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'م';
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0))
    .join('');
}

export function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'number') {
    const ms = value < 1e12 ? value * 1000 : value;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === 'string') {
    const raw = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00+03:00` : value;
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === 'object') {
    const v = value as { toDate?: () => Date; seconds?: number; _seconds?: number };
    if (typeof v.toDate === 'function') {
      try {
        return v.toDate();
      } catch {
        return null;
      }
    }
    const seconds = v.seconds ?? v._seconds;
    if (typeof seconds === 'number') return new Date(seconds * 1000);
  }
  return null;
}

const DATE_TIME = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Riyadh',
});

const DATE_ONLY = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Riyadh',
});

const TIME_ONLY = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Riyadh',
});

export function formatDateTime(value: unknown): string {
  const d = toDate(value);
  return d ? DATE_TIME.format(d) : '—';
}

export function formatDay(value: unknown): string {
  const d = toDate(value);
  return d ? DATE_ONLY.format(d) : '—';
}

export function formatTime(value: unknown): string {
  const d = toDate(value);
  return d ? TIME_ONLY.format(d) : '—';
}

export function isoDate(value: unknown): string {
  const d = toDate(value);
  return d ? d.toISOString().slice(0, 10) : '';
}

export function monthKey(value: unknown = new Date()): string {
  const d = toDate(value) ?? new Date();
  return d.toISOString().slice(0, 7);
}

const MONTH_LABEL = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  month: 'long',
  timeZone: 'UTC',
});

const MONTH_SHORT = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  month: 'short',
  timeZone: 'UTC',
});

export function monthLabel(key: string, short = false): string {
  const d = new Date(`${key}-01T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return key;
  return (short ? MONTH_SHORT : MONTH_LABEL).format(d);
}

export function monthRange(count: number, from: Date = new Date()): string[] {
  const keys: string[] = [];
  const base = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), 1));
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(base);
    d.setUTCMonth(base.getUTCMonth() - i);
    keys.push(d.toISOString().slice(0, 7));
  }
  return keys;
}

const RELATIVE = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' });

export function relativeTime(value: unknown, now: number = Date.now()): string {
  const d = toDate(value);
  if (!d) return '';
  const diff = d.getTime() - now;
  const abs = Math.abs(diff);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (abs < minute) return 'الآن';
  if (abs < hour) return RELATIVE.format(Math.round(diff / minute), 'minute');
  if (abs < day) return RELATIVE.format(Math.round(diff / hour), 'hour');
  if (abs < 30 * day) return RELATIVE.format(Math.round(diff / day), 'day');
  if (abs < 365 * day) return RELATIVE.format(Math.round(diff / (30 * day)), 'month');
  return RELATIVE.format(Math.round(diff / (365 * day)), 'year');
}

export function riyadhNow(): { time: string; date: string; hijri: string } {
  const now = new Date();
  const time = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Riyadh',
  }).format(now);
  const date = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Riyadh',
  }).format(now);
  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Riyadh',
    }).format(now);
  } catch {
    hijri = '';
  }
  return { time, date, hijri };
}

export type CsvCell = string | number | boolean | null | undefined;

export function downloadCsv(filename: string, rows: CsvCell[][]): void {
  const escape = (value: CsvCell) => {
    const s = value === null || value === undefined ? '' : String(value);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const body = rows.map((r) => r.map(escape).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${body}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const STATUS_TONES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200',
  confirmed: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200',
  paid: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200',
  active: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200',
  completed: 'bg-stone-200 text-stone-700 dark:bg-stone-400/15 dark:text-stone-200',
  waiting_list: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-400/15 dark:text-indigo-200',
  in_progress: 'bg-sky-100 text-sky-900 dark:bg-sky-400/15 dark:text-sky-200',
  cancelled: 'bg-rose-100 text-rose-900 dark:bg-rose-400/15 dark:text-rose-200',
  rejected: 'bg-rose-100 text-rose-900 dark:bg-rose-400/15 dark:text-rose-200',
  inactive: 'bg-stone-200 text-stone-600 dark:bg-stone-400/15 dark:text-stone-300',
  draft: 'bg-stone-200 text-stone-600 dark:bg-stone-400/15 dark:text-stone-300',
  unpaid: 'bg-rose-100 text-rose-900 dark:bg-rose-400/15 dark:text-rose-200',
};

export function statusTone(status: string): string {
  return STATUS_TONES[status] ?? 'bg-muted text-ink-soft';
}

export function safeErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'حدث خطأ غير متوقع';
}

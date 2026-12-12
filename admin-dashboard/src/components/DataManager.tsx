'use client';

import { useEffect, useMemo, useState, useTransition, type ReactNode } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { LookupOption } from '@/services/admin';
import type { ColumnDef, FieldDef, ModuleDef } from '@/lib/modules';
import { Drawer, ConfirmDialog } from '@/components/ui/Drawer';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { cn, downloadCsv, formatDateTime, formatDay, formatInt, formatSAR, isoDate, percent, toDate } from '@/lib/utils';

type Row = Record<string, unknown> & { id: string };
type Lookups = { trips: LookupOption[]; categories: LookupOption[]; places: LookupOption[] };

const textOf = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(textOf).join('، ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

const hasValue = (value: unknown): boolean => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
};

const newId = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

const nowLocal = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

function optionsFor(field: FieldDef, lookups: Lookups): LookupOption[] {
  if (field.lookup) return lookups[field.lookup] ?? [];
  return field.options ?? [];
}

function Stat({ label, value, hint, icon, tone }: { label: string; value: string; hint: string; icon: IconName; tone: string }) {
  return (
    <div className="card card-hover flex items-center gap-3 p-4">
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', tone)}>
        <Icon name={icon} size={19} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[0.68rem] font-bold text-ink-soft">{label}</p>
        <p className="truncate text-[1.05rem] font-extrabold tabular-nums">{value}</p>
        <p className="truncate text-[0.6rem] text-ink-soft/70">{hint}</p>
      </div>
    </div>
  );
}

export function DataManager({ def, rows, lookups }: { def: ModuleDef; rows: Row[]; lookups: Lookups }) {
  const toast = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Row[]>(rows);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [drawer, setDrawer] = useState<{ mode: 'view' | 'edit' | 'create'; row: Row } | null>(null);
  const [form, setForm] = useState<Row>({ id: '' });
  const [jsonDrafts, setJsonDrafts] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [bulkConfirm, setBulkConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setItems(rows);
  }, [rows]);

  useEffect(() => {
    if (searchParams.get('new') === '1' && !def.readOnly) openCreate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, def.readOnly]);

  useEffect(() => {
    setPage(1);
  }, [query, sort, pageSize, def.key]);

  const primary = (row: Row) => textOf(row[def.primary]) || row.id;

  function rowComplete(row: Row): boolean {
    const required = def.fields.filter((field) => field.required);
    if (!required.length) return hasValue(row[def.primary]);
    return required.every((field) => hasValue(row[field.key]));
  }

  function makeBlank(): Row {
    const draft: Row = { id: newId() };
    for (const field of def.fields) {
      if (field.type === 'switch') draft[field.key] = Boolean(field.defaultValue);
      else if (field.type === 'number') draft[field.key] = Number(field.defaultValue ?? 0);
      else if (field.multiple) draft[field.key] = Array.isArray(field.defaultValue) ? field.defaultValue : [];
      else if (field.type === 'json') draft[field.key] = field.defaultValue ?? [];
      else draft[field.key] = field.defaultValue ?? '';
    }
    for (const key of ['createdAt', 'publishedAt']) {
      const field = def.fields.find((candidate) => candidate.key === key);
      if (field?.type === 'datetime' && !hasValue(draft[key])) draft[key] = nowLocal();
    }
    return draft;
  }

  function prepareForm(row: Row) {
    const next: Row = { ...row };
    const drafts: Record<string, string> = {};
    for (const field of def.fields) {
      if (field.type === 'json') {
        const value = row[field.key] ?? field.defaultValue ?? [];
        next[field.key] = value;
        drafts[field.key] = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
      } else if (field.type === 'tags') {
        next[field.key] = Array.isArray(row[field.key]) ? (row[field.key] as unknown[]).map(textOf).join('، ') : textOf(row[field.key]);
      } else if ((field.type === 'date' || field.type === 'datetime') && typeof row[field.key] === 'string') {
        next[field.key] = (row[field.key] as string).replace(' ', 'T').slice(0, field.type === 'date' ? 10 : 16);
      }
    }
    return { next, drafts };
  }

  function openView(row: Row) {
    setDrawer({ mode: 'view', row });
    setFormError('');
  }

  function openEdit(row: Row) {
    const prepared = prepareForm(row);
    setForm(prepared.next);
    setJsonDrafts(prepared.drafts);
    setFormError('');
    setDrawer({ mode: 'edit', row });
  }

  function openCreate() {
    const prepared = prepareForm(makeBlank());
    setForm(prepared.next);
    setJsonDrafts(prepared.drafts);
    setFormError('');
    setDrawer({ mode: 'create', row: prepared.next });
  }

  function duplicate(row: Row) {
    const copy: Row = { ...row, id: newId() };
    copy[def.primary] = `${primary(row)} (نسخة)`;
    if ('slug' in copy) copy.slug = `${textOf(copy.slug)}-copy`;
    const prepared = prepareForm(copy);
    setForm(prepared.next);
    setJsonDrafts(prepared.drafts);
    setFormError('');
    setDrawer({ mode: 'create', row: prepared.next });
    toast.info('عدّلي الحقول ثم احفظي السجل الجديد.');
  }

  const searchKeys = def.searchKeys?.length ? def.searchKeys : [def.primary, ...(def.secondary ?? [])];

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = items.filter((row) => {
      if (!term) return true;
      return searchKeys.some((key) => textOf(row[key]).toLowerCase().includes(term));
    });
    return list.sort((a, b) => {
      if (sort === 'name-asc') return primary(a).localeCompare(primary(b), 'ar');
      if (sort === 'name-desc') return primary(b).localeCompare(primary(a), 'ar');
      const aTime = toDate(a.createdAt ?? a.updatedAt)?.getTime() ?? 0;
      const bTime = toDate(b.createdAt ?? b.updatedAt)?.getTime() ?? 0;
      return sort === 'oldest' ? aTime - bTime : bTime - aTime;
    });
  }, [items, query, sort, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const stats = useMemo(() => {
    const complete = items.filter(rowComplete).length;
    const thisMonth = new Date().toISOString().slice(0, 7);
    const added = items.filter((row) => textOf(row.createdAt ?? row.updatedAt).slice(0, 7) === thisMonth).length;
    return { total: items.length, complete, missing: items.length - complete, added };
  }, [items, def]);

  const pageIds = pageRows.map((row) => row.id);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  function toggleSelect(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function setValue(key: string, value: unknown) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function optionLabel(field: FieldDef | undefined, value: unknown): string {
    if (!field) return textOf(value);
    const options = optionsFor(field, lookups);
    return options.find((option) => option.value === textOf(value))?.label ?? textOf(value);
  }

  function buildPayload(): Record<string, unknown> {
    const data: Record<string, unknown> = {};
    for (const field of def.fields) {
      const raw = form[field.key];
      if (field.required && field.type !== 'switch') {
        const empty = raw === null || raw === undefined || raw === '' || (Array.isArray(raw) && raw.length === 0);
        if (empty) throw new Error(`الحقل «${field.label}» مطلوب.`);
      }
      if (field.type === 'number') {
        const value = Number(raw);
        if (!Number.isFinite(value)) throw new Error(`قيمة «${field.label}» يجب أن تكون رقمًا.`);
        data[field.key] = value;
      } else if (field.type === 'switch') {
        data[field.key] = raw === true;
      } else if (field.type === 'tags') {
        data[field.key] = textOf(raw)
          .split(/[,،]/)
          .map((part) => part.trim())
          .filter(Boolean);
      } else if (field.type === 'json') {
        try {
          data[field.key] = JSON.parse(jsonDrafts[field.key] || 'null');
        } catch {
          throw new Error(`حقل «${field.label}» ليس JSON صالحًا.`);
        }
      } else if (field.multiple) {
        data[field.key] = Array.isArray(raw) ? raw : [];
      } else {
        data[field.key] = raw === null || raw === undefined ? '' : String(raw);
      }
    }
    if (def.key === 'trips') {
      const slug = textOf(data.slug).trim();
      if (!slug) throw new Error('رابط الرحلة (slug) مطلوب.');
      data.slug = slug;
      for (const key of ['schedules', 'placeIds', 'services', 'itinerary']) {
        if (!Array.isArray(data[key])) data[key] = [];
      }
      for (const key of ['adultPrice', 'childPrice']) {
        if (typeof data[key] !== 'number' || data[key] < 0) throw new Error('الأسعار يجب أن تكون أرقامًا موجبة.');
      }
    }
    return data;
  }

  async function save() {
    if (!drawer) return;
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload();
      const isNew = !items.some((row) => row.id === form.id);
      const response = await fetch('/api/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collection: def.collection, id: form.id, data: payload }),
      });
      if (!response.ok) throw new Error('تعذر الحفظ. تحققي من الحقول وصلاحية الجلسة.');
      const saved: Row = { ...payload, id: form.id };
      setItems((current) => (isNew ? [saved, ...current] : current.map((row) => (row.id === form.id ? { ...row, ...saved } : row))));
      setDrawer(null);
      toast.success(isNew ? `تمت إضافة ${def.singular} بنجاح.` : `تم تحديث ${def.singular} بنجاح.`);
      startTransition(() => router.refresh());
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : 'تعذر الحفظ.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: Row) {
    setDeleting(true);
    try {
      const response = await fetch('/api/manage', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collection: def.collection, id: row.id }),
      });
      if (!response.ok) throw new Error();
      setItems((current) => current.filter((item) => item.id !== row.id));
      setSelected((current) => {
        const next = new Set(current);
        next.delete(row.id);
        return next;
      });
      if (drawer?.row.id === row.id) setDrawer(null);
      toast.success(`تم حذف ${def.singular}.`);
      startTransition(() => router.refresh());
    } catch {
      toast.error('تعذر الحذف. تحققي من الاتصال وصلاحية الجلسة.');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  async function bulkRemove() {
    const ids = [...selected];
    if (!ids.length) return;
    setDeleting(true);
    try {
      const results = await Promise.all(
        ids.map(async (id) => {
          try {
            const response = await fetch('/api/manage', {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ collection: def.collection, id }),
            });
            return response.ok;
          } catch {
            return false;
          }
        }),
      );
      const okIds = ids.filter((_, index) => results[index]);
      setItems((current) => current.filter((row) => !okIds.includes(row.id)));
      setSelected(new Set());
      if (okIds.length) toast.success(`تم حذف ${formatInt(okIds.length)} سجل.`);
      if (okIds.length < ids.length) toast.error(`تعذر حذف ${formatInt(ids.length - okIds.length)} سجل.`);
      startTransition(() => router.refresh());
    } finally {
      setDeleting(false);
      setBulkConfirm(false);
    }
  }

  async function copyValue(value: unknown, label: string) {
    try {
      await navigator.clipboard.writeText(textOf(value));
      toast.success(`${label} تم النسخ.`);
    } catch {
      toast.error('تعذر النسخ من المتصفح.');
    }
  }

  function exportCsv() {
    const header = def.columns.map((column) => column.label);
    const body = filtered.map((row) =>
      def.columns.map((column) => {
        const field = def.fields.find((candidate) => candidate.key === column.key);
        const value = row[column.key];
        if (column.kind === 'image') return typeof value === 'string' && value.startsWith('data:') ? 'صورة مضمّنة' : textOf(value);
        if (column.kind === 'bool') return value === true ? 'نعم' : 'لا';
        if (column.kind === 'money') return formatSAR(value);
        if (column.kind === 'date') return value ? formatDateTime(value) : '';
        if (column.kind === 'badge') return optionLabel(field, value);
        if (Array.isArray(value)) return value.map(textOf).join(' | ');
        return textOf(value);
      }),
    );
    downloadCsv(`${def.key}-${isoDate(new Date())}.csv`, [header, ...body]);
    toast.success(`تم تصدير ${formatInt(filtered.length)} سجلًا.`);
  }

  function refresh() {
    startTransition(() => router.refresh());
    toast.info('جارٍ تحديث البيانات…');
  }

  function renderCell(row: Row, column: ColumnDef) {
    const value = row[column.key];
    const field = def.fields.find((candidate) => candidate.key === column.key);
    if (column.kind === 'image') {
      if (typeof value === 'string' && value) {
        return <img src={value} alt="" loading="lazy" className="h-10 w-14 rounded-lg border border-line object-cover" />;
      }
      return <span className="grid size-9 place-items-center rounded-lg bg-muted text-ink-soft"><Icon name="image" size={15} /></span>;
    }
    if (column.kind === 'bool') {
      return (
        <span className={cn('pill text-[0.62rem]', value === true ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200' : 'bg-muted text-ink-soft')}>
          {value === true ? 'نعم' : 'لا'}
        </span>
      );
    }
    if (column.kind === 'money') return <span className="whitespace-nowrap font-bold tabular-nums">{formatSAR(value)}</span>;
    if (column.kind === 'number') return <span className="font-bold tabular-nums">{formatInt(value)}</span>;
    if (column.kind === 'rating') {
      return (
        <span className="inline-flex items-center gap-1 font-bold tabular-nums">
          <span className="text-gold-text">★</span> {Number(value) ? Number(value).toFixed(1) : '—'}
        </span>
      );
    }
    if (column.kind === 'date') return <span className="whitespace-nowrap text-[0.72rem] text-ink-soft">{value ? formatDateTime(value) : '—'}</span>;
    if (column.kind === 'tags') {
      const list = Array.isArray(value) ? value : textOf(value).split(/[,،]/).filter(Boolean);
      return (
        <span className="flex max-w-48 flex-wrap gap-1">
          {list.slice(0, 2).map((tag, index) => (
            <span key={`${textOf(tag)}-${index}`} className="rounded-md bg-muted px-1.5 py-0.5 text-[0.6rem] font-bold text-ink-soft">{textOf(tag)}</span>
          ))}
          {list.length > 2 && <span className="text-[0.6rem] text-ink-soft">+{list.length - 2}</span>}
        </span>
      );
    }
    if (column.kind === 'badge') {
      const label = optionLabel(field, value);
      return label ? <span className="pill bg-muted text-ink-soft">{label}</span> : <span className="text-ink-soft/50">—</span>;
    }
    const content = textOf(value);
    return <span className="block max-w-56 truncate" title={content}>{content || <span className="text-ink-soft/50">—</span>}</span>;
  }

  function renderDetail(field: FieldDef, row: Row) {
    const value = row[field.key];
    if (!hasValue(value)) return <span className="text-ink-soft/50">—</span>;
    if (field.type === 'image' && typeof value === 'string') {
      return (
        <div className="space-y-1.5">
          <img src={value} alt="" className="max-h-40 w-full rounded-xl border border-line object-cover" />
          <a href={value} target="_blank" rel="noreferrer" className="block truncate font-mono text-[0.65rem] text-gold-text" dir="ltr">{value.startsWith('data:') ? 'صورة مضمّنة (Base64)' : value}</a>
        </div>
      );
    }
    if ((field.type === 'url' || /Url|url/.test(field.key)) && typeof value === 'string' && /^https?:/i.test(value)) {
      return <a href={value} target="_blank" rel="noreferrer" className="break-all text-[0.75rem] font-bold text-gold-text" dir="ltr">{value}</a>;
    }
    if (field.type === 'switch') {
      return <span className={cn('pill text-[0.65rem]', value === true ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200' : 'bg-muted text-ink-soft')}>{value === true ? 'نعم' : 'لا'}</span>;
    }
    if (field.type === 'tags' || Array.isArray(value)) {
      const list = Array.isArray(value) ? value : textOf(value).split(/[,،]/).filter(Boolean);
      return <span className="flex flex-wrap gap-1">{list.map((tag, index) => <span key={index} className="rounded-md bg-muted px-1.5 py-0.5 text-[0.65rem] font-bold">{textOf(tag)}</span>)}</span>;
    }
    if (field.type === 'json') {
      return <pre dir="ltr" className="max-h-48 overflow-auto rounded-lg bg-surface-2 p-2 text-[0.65rem] leading-relaxed">{JSON.stringify(value, null, 2)}</pre>;
    }
    if (field.type === 'datetime') return <span className="font-bold">{formatDateTime(value)}</span>;
    if (field.type === 'date') return <span className="font-bold">{formatDay(value)}</span>;
    if (field.type === 'number') {
      if (/price|amount|sar|cost/i.test(field.key)) return <span className="font-bold tabular-nums">{formatSAR(value)}</span>;
      return <span className="font-bold tabular-nums">{formatInt(value)}</span>;
    }
    if (field.type === 'select') return <span className="font-bold">{optionLabel(field, value)}</span>;
    if (field.type === 'textarea') return <span className="whitespace-pre-wrap leading-relaxed">{textOf(value)}</span>;
    return <span className="break-words">{textOf(value)}</span>;
  }

  function renderField(field: FieldDef) {
    const value = form[field.key];
    const options = optionsFor(field, lookups);
    const span = field.span === 2 ? 'sm:col-span-2' : '';
    const inputClass = 'field mt-1';
    let control: ReactNode;

    if (field.type === 'textarea') {
      control = <textarea value={textOf(value)} onChange={(event) => setValue(field.key, event.target.value)} rows={3} placeholder={field.placeholder} className={inputClass} />;
    } else if (field.type === 'json') {
      control = (
        <textarea
          value={jsonDrafts[field.key] ?? ''}
          onChange={(event) => setJsonDrafts((current) => ({ ...current, [field.key]: event.target.value }))}
          rows={6}
          dir="ltr"
          spellCheck={false}
          className={cn(inputClass, 'font-mono text-[0.72rem]')}
        />
      );
    } else if (field.type === 'number') {
      control = <input type="number" step="any" value={value === null || value === undefined ? '' : String(value)} onChange={(event) => setValue(field.key, event.target.value)} placeholder={field.placeholder} className={inputClass} dir="ltr" />;
    } else if (field.type === 'date' || field.type === 'datetime') {
      control = (
        <input
          type={field.type === 'date' ? 'date' : 'datetime-local'}
          value={textOf(value).slice(0, field.type === 'date' ? 10 : 16)}
          onChange={(event) => setValue(field.key, event.target.value)}
          className={inputClass}
          dir="ltr"
        />
      );
    } else if (field.type === 'switch') {
      const on = value === true;
      control = (
        <button type="button" onClick={() => setValue(field.key, !on)} aria-pressed={on} className={cn('mt-1 flex h-10 w-full items-center justify-between rounded-xl border px-3 text-[0.78rem] font-bold transition', on ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200' : 'border-line bg-surface text-ink-soft')}>
          <span>{on ? 'مفعّل' : 'غير مفعّل'}</span>
          <span className={cn('flex h-5 w-9 items-center rounded-full p-0.5 transition', on ? 'bg-emerald-500' : 'bg-muted')}>
            <span className={cn('size-4 rounded-full bg-white shadow transition', on ? 'translate-x-0' : '-translate-x-4')} />
          </span>
        </button>
      );
    } else if (field.type === 'tags') {
      control = (
        <div>
          <input value={textOf(value)} onChange={(event) => setValue(field.key, event.target.value)} placeholder={field.placeholder ?? 'قيمة، قيمة، قيمة'} className={inputClass} />
          <span className="mt-1.5 flex flex-wrap gap-1">
            {textOf(value).split(/[,،]/).map((tag) => tag.trim()).filter(Boolean).map((tag, index) => (
              <span key={`${tag}-${index}`} className="rounded-md bg-gold/15 px-1.5 py-0.5 text-[0.62rem] font-bold text-gold-text">{tag}</span>
            ))}
          </span>
        </div>
      );
    } else if (field.type === 'select' && field.multiple) {
      const selectedValues = Array.isArray(value) ? (value as string[]) : [];
      control = (
        <div className="mt-1 max-h-36 overflow-y-auto rounded-xl border border-line bg-surface p-2">
          {options.length ? (
            <div className="flex flex-wrap gap-1.5">
              {options.map((option) => {
                const active = selectedValues.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setValue(field.key, active ? selectedValues.filter((item) => item !== option.value) : [...selectedValues, option.value])}
                    className={cn('chip text-[0.68rem]', active && 'chip-active')}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="p-2 text-[0.7rem] text-ink-soft">لا توجد خيارات متاحة بعد.</p>
          )}
          <p className="mt-1 px-1 text-[0.6rem] text-ink-soft">محدد: {formatInt(selectedValues.length)}</p>
        </div>
      );
    } else if (field.type === 'select') {
      control = (
        <select value={textOf(value)} onChange={(event) => setValue(field.key, event.target.value)} className={inputClass}>
          <option value="">— اختاري —</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      );
    } else if (field.type === 'image') {
      control = (
        <div>
          <input value={textOf(value)} onChange={(event) => setValue(field.key, event.target.value)} placeholder={field.placeholder ?? 'https://... أو /madinah/1.webp'} className={inputClass} dir="ltr" />
          {typeof value === 'string' && value && <img src={value} alt="" className="mt-2 h-20 w-28 rounded-xl border border-line object-cover" />}
        </div>
      );
    } else {
      control = <input value={textOf(value)} onChange={(event) => setValue(field.key, event.target.value)} placeholder={field.placeholder} className={inputClass} dir={field.type === 'text' && /email|slug|url|phone|code/i.test(field.key) ? 'ltr' : undefined} />;
    }

    return (
      <div key={field.key} className={span}>
        <label className="text-[0.7rem] font-bold text-ink-soft">
          {field.label}
          {field.required && <span className="text-rose-500"> *</span>}
        </label>
        {control}
        {field.help && <p className="mt-0.5 text-[0.6rem] text-ink-soft/70">{field.help}</p>}
      </div>
    );
  }

  const drawerTitle = drawer?.mode === 'view' ? primary(drawer.row) : drawer?.mode === 'create' ? `إضافة ${def.singular}` : `تعديل ${def.singular}`;
  const drawerSubtitle =
    drawer?.mode === 'view'
      ? (def.secondary ?? []).map((key) => textOf(drawer.row[key])).filter(Boolean).slice(0, 2).join(' · ') || def.collection
      : drawer?.mode === 'create'
        ? `سيُضاف إلى مجموعة ${def.collection}`
        : `المعرّف: ${drawer?.row.id ?? ''}`;

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="إجمالي السجلات" value={formatInt(stats.total)} hint={`${formatInt(filtered.length)} بعد البحث`} icon={def.icon} tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200" />
        <Stat label="سجلات مكتملة" value={formatInt(stats.complete)} hint={`${percent(stats.complete, stats.total)}% من الإجمالي`} icon="badgeCheck" tone="bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200" />
        <Stat label="تحتاج استكمال" value={formatInt(stats.missing)} hint="حقول مطلوبة ناقصة" icon="alert" tone="bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200" />
        <Stat label="أُضيفت هذا الشهر" value={formatInt(stats.added)} hint="حسب تاريخ الإنشاء" icon="sparkles" tone="bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-200" />
      </section>

      <section className="card p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex h-10 min-w-52 flex-1 items-center gap-2 rounded-xl border border-line bg-surface px-3">
            <Icon name="search" size={15} className="shrink-0 text-ink-soft" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`ابحث في ${def.title}…`} className="w-full bg-transparent text-[0.8rem] outline-none" />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="مسح البحث" className="text-ink-soft hover:text-ink"><Icon name="close" size={14} /></button>
            )}
          </label>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="field h-10 w-auto min-w-28 py-0 text-[0.76rem]" aria-label="ترتيب">
            <option value="newest">الأحدث</option>
            <option value="oldest">الأقدم</option>
            <option value="name-asc">الاسم أ - ي</option>
            <option value="name-desc">الاسم ي - أ</option>
          </select>
          <select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))} className="field h-10 w-auto py-0 text-[0.76rem]" aria-label="عدد الصفوف">
            {[10, 25, 50].map((size) => <option key={size} value={size}>{size} / صفحة</option>)}
          </select>
          <button type="button" onClick={refresh} className="icon-btn size-10 rounded-xl" aria-label="تحديث">
            <Icon name={pending ? 'refreshClock' : 'refresh'} size={16} />
          </button>
          <button type="button" onClick={exportCsv} className="btn btn-soft btn-sm h-10"><Icon name="download" size={14} /> CSV</button>
          {!def.readOnly && (
            <button type="button" onClick={openCreate} className="btn btn-pine btn-sm h-10">
              <Icon name="plus" size={14} /> إضافة {def.singular}
            </button>
          )}
        </div>
      </section>

      {def.readOnly && (
        <p className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/60 px-3 py-2 text-[0.74rem] text-ink-soft">
          <Icon name="lock" size={14} className="text-gold-text" /> هذه البيانات للعرض فقط، وتُدار من التطبيق أو تلقائيًا.
        </p>
      )}

      <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--card-shadow)]">
        <div className="overflow-x-auto">
          <table className="data-table min-w-[820px]">
            <thead>
              <tr>
                {!def.readOnly && (
                  <th className="w-10">
                    <input
                      type="checkbox"
                      aria-label="تحديد كل الصفحة"
                      checked={allPageSelected}
                      onChange={() => {
                        setSelected((current) => {
                          const next = new Set(current);
                          if (allPageSelected) pageIds.forEach((id) => next.delete(id));
                          else pageIds.forEach((id) => next.add(id));
                          return next;
                        });
                      }}
                      className="size-4 accent-[#39785d]"
                    />
                  </th>
                )}
                {def.columns.map((column) => <th key={column.key} style={column.width ? { width: column.width } : undefined}>{column.label}</th>)}
                <th className="text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row) => (
                <tr key={row.id} className={cn('cursor-pointer', selected.has(row.id) && 'bg-gold/5')} onClick={() => openView(row)}>
                  {!def.readOnly && (
                    <td onClick={(event) => event.stopPropagation()}>
                      <input type="checkbox" aria-label="تحديد السجل" checked={selected.has(row.id)} onChange={() => toggleSelect(row.id)} className="size-4 accent-[#39785d]" />
                    </td>
                  )}
                  {def.columns.map((column, index) => (
                    <td key={column.key} className={cn(index > 3 && 'hidden xl:table-cell')}>{renderCell(row, column)}</td>
                  ))}
                  <td onClick={(event) => event.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" onClick={() => openView(row)} className="icon-btn size-8 rounded-lg" aria-label="عرض">
                        <Icon name="eye" size={14} />
                      </button>
                      {!def.readOnly && (
                        <>
                          <button type="button" onClick={() => openEdit(row)} className="icon-btn size-8 rounded-lg" aria-label="تعديل">
                            <Icon name="edit" size={14} />
                          </button>
                          <button type="button" onClick={() => setDeleteTarget(row)} className="icon-btn size-8 rounded-lg text-rose-600 dark:text-rose-300" aria-label="حذف">
                            <Icon name="trash" size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!pageRows.length && (
          <div className="grid place-items-center gap-2 px-4 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-muted text-ink-soft"><Icon name={query ? 'search' : def.icon} size={26} /></span>
            <p className="text-sm font-extrabold">{query ? 'لا توجد نتائج مطابقة' : `لا توجد سجلات في ${def.title} بعد`}</p>
            <p className="text-xs text-ink-soft">{query ? 'جرّبي كلمة بحث أخرى.' : 'ابدئي بإضافة أول سجل.'}</p>
            <div className="mt-1 flex gap-2">
              {query && <button type="button" onClick={() => setQuery('')} className="btn btn-soft btn-sm">مسح البحث</button>}
              {!def.readOnly && !query && <button type="button" onClick={openCreate} className="btn btn-pine btn-sm"><Icon name="plus" size={13} /> إضافة {def.singular}</button>}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
          <p className="text-[0.7rem] text-ink-soft">
            عرض <b>{formatInt(pageRows.length)}</b> من <b>{formatInt(filtered.length)}</b> سجل
            {selected.size > 0 && <span className="ms-2 text-gold-text">· محدد {formatInt(selected.size)}</span>}
          </p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage <= 1} className="icon-btn size-8 rounded-lg" aria-label="السابق">
              <Icon name="chevronRight" size={15} />
            </button>
            <span className="text-[0.72rem] font-bold tabular-nums">{safePage} / {totalPages}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={safePage >= totalPages} className="icon-btn size-8 rounded-lg" aria-label="التالي">
              <Icon name="chevronLeft" size={15} />
            </button>
          </div>
        </div>
      </section>

      {selected.size > 0 && !def.readOnly && (
        <div className="fixed bottom-4 left-1/2 z-50 flex max-w-[94vw] -translate-x-1/2 flex-wrap items-center gap-2 rounded-2xl border border-gold/40 bg-pine p-2.5 pe-3 text-ivory shadow-2xl">
          <span className="grid size-8 place-items-center rounded-xl bg-gold text-[0.72rem] font-extrabold text-pine-deep tabular-nums">{selected.size}</span>
          <span className="text-[0.78rem] font-bold">سجل محدد</span>
          <button type="button" disabled={deleting} onClick={() => setBulkConfirm(true)} className="btn btn-sm border border-white/20 text-ivory hover:bg-rose-500/20">
            <Icon name="trash" size={13} /> حذف المحدد
          </button>
          <button type="button" onClick={() => setSelected(new Set())} className="icon-btn icon-btn-dark size-8" aria-label="إلغاء التحديد">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <Drawer
        open={!!drawer}
        onClose={() => setDrawer(null)}
        title={drawerTitle}
        subtitle={drawerSubtitle}
        widthClass={drawer?.mode === 'view' ? 'sm:max-w-[34rem]' : 'sm:max-w-[44rem]'}
        footer={
          drawer?.mode === 'view' ? (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setDrawer(null)} className="btn btn-soft flex-1">إغلاق</button>
              {!def.readOnly && (
                <>
                  <button type="button" onClick={() => duplicate(drawer.row)} className="icon-btn size-10 rounded-xl" aria-label="نسخ السجل" title="نسخ السجل"><Icon name="copy" size={16} /></button>
                  <button type="button" onClick={() => setDeleteTarget(drawer.row)} className="icon-btn size-10 rounded-xl text-rose-600 dark:text-rose-300" aria-label="حذف السجل" title="حذف"><Icon name="trash" size={16} /></button>
                  <button type="button" onClick={() => openEdit(items.find((row) => row.id === drawer.row.id) ?? drawer.row)} className="btn btn-pine flex-1"><Icon name="edit" size={14} /> تعديل</button>
                </>
              )}
            </div>
          ) : (
            <div className="flex gap-2">
              <button type="button" onClick={() => setDrawer(null)} disabled={saving} className="btn btn-soft flex-1">إلغاء</button>
              <button type="button" onClick={() => void save()} disabled={saving} className="btn btn-pine flex-1">
                {saving ? <><Icon name="refreshClock" size={14} /> جارٍ الحفظ…</> : <><Icon name="check" size={14} /> حفظ</>}
              </button>
            </div>
          )
        }
      >
        {drawer?.mode === 'view' ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/50 p-3.5">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-pine text-gold-soft"><Icon name={def.icon} size={22} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.95rem] font-extrabold">{primary(drawer.row)}</p>
                <p className="truncate text-[0.68rem] text-ink-soft">{(def.secondary ?? []).map((key) => textOf(drawer.row[key])).filter(Boolean).join(' · ') || def.collection}</p>
              </div>
              <span className={cn('pill text-[0.62rem]', rowComplete(drawer.row) ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200')}>
                {rowComplete(drawer.row) ? 'مكتمل' : 'يحتاج استكمال'}
              </span>
            </div>

            <dl className="space-y-2">
              {def.fields.map((field) => (
                <div key={field.key} className="grid grid-cols-[7.5rem_1fr] gap-3 rounded-xl border border-line px-3 py-2.5">
                  <dt className="text-[0.68rem] font-bold text-ink-soft">{field.label}</dt>
                  <dd className="min-w-0 text-[0.78rem]">{renderDetail(field, drawer.row)}</dd>
                </div>
              ))}
            </dl>

            <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/40 px-3 py-2">
              <span className="text-[0.62rem] font-bold text-ink-soft">المعرّف</span>
              <code className="min-w-0 flex-1 truncate font-mono text-[0.65rem]" dir="ltr">{drawer.row.id}</code>
              <button type="button" onClick={() => void copyValue(drawer.row.id, 'المعرّف')} className="icon-btn size-7 rounded-lg" aria-label="نسخ المعرّف"><Icon name="copy" size={12} /></button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {formError && (
              <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[0.76rem] font-bold text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-200" role="alert">
                <Icon name="alert" size={15} className="mt-0.5 shrink-0" /> {formError}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">{def.fields.map((field) => renderField(field))}</div>
            <p className="rounded-xl bg-surface-2/60 p-2.5 text-[0.64rem] text-ink-soft">
              <b className="text-ink">ملاحظة:</b> يُحفظ السجل في مجموعة <code dir="ltr" className="font-mono">{def.collection}</code>. الحقول غير الظاهرة في هذه القائمة تبقى كما هي عند التعديل.
            </p>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && void remove(deleteTarget)}
        title={`حذف ${def.singular}؟`}
        message={deleteTarget ? `سيُحذف «${primary(deleteTarget)}» نهائيًا من قاعدة البيانات. لا يمكن التراجع.` : ''}
        confirmLabel="حذف نهائي"
        busy={deleting}
      />

      <ConfirmDialog
        open={bulkConfirm}
        onClose={() => setBulkConfirm(false)}
        onConfirm={() => void bulkRemove()}
        title={`حذف ${formatInt(selected.size)} سجل؟`}
        message="سيتم حذف السجلات المحددة نهائيًا. تأكدي قبل المتابعة."
        confirmLabel="حذف المحدد"
        busy={deleting}
      />
    </div>
  );
}

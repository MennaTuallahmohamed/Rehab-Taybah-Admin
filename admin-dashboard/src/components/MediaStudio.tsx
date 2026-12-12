'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { ConfirmDialog } from '@/components/ui/Drawer';
import { useToast } from '@/components/ui/Toast';
import { cn, formatDateTime, formatInt, initials, percent } from '@/lib/utils';

interface TripOption {
  slug: string;
  title: string;
}

interface Review {
  id: string;
  name: string;
  rating: number;
  text: string;
  approved: boolean;
  createdAt: string;
}

interface Content {
  photos: string[];
  photoIds: string[];
  reviews: Review[];
}

interface DeleteTarget {
  kind: 'photo' | 'review';
  id: string;
  label: string;
}

const PHOTO_TARGET = 850_000;

function renderPhoto(file: File, maxDim: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('المتصفح لا يدعم معالجة الصور.'));
        return;
      }
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('تعذر قراءة ملف الصورة.'));
    };
    image.src = objectUrl;
  });
}

async function compressPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('الملف المختار ليس صورة.');
  if (file.size > 15_000_000) throw new Error('حجم الصورة الأصلي كبير جدًا (الحد 15 ميجابايت).');
  let maxDim = 1500;
  let quality = 0.85;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const dataUrl = await renderPhoto(file, maxDim, quality);
    if (dataUrl.length <= PHOTO_TARGET) return dataUrl;
    maxDim = Math.round(maxDim * 0.8);
    quality = Math.max(0.55, quality - 0.1);
  }
  throw new Error('تعذر ضغط الصورة لحجم مناسب. جرّبي صورة أصغر.');
}

function Stars({ rating, size = 'text-[0.8rem]' }: { rating: number; size?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5 tracking-tight', size)} aria-label={`${rating} من 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <span key={value} className={value <= Math.round(rating) ? 'text-gold-text' : 'text-line'}>★</span>
      ))}
    </span>
  );
}

export function MediaStudio({ trips }: { trips: TripOption[] }) {
  const toast = useToast();
  const [slug, setSlug] = useState(trips[0]?.slug ?? '');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoIds, setPhotoIds] = useState<string[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [reviewTab, setReviewTab] = useState<'all' | 'pending' | 'approved'>('all');
  const [reviewQuery, setReviewQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [lastSync, setLastSync] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const apply = (data: Partial<Content>) => {
    if (Array.isArray(data.photos)) setPhotos(data.photos);
    if (Array.isArray(data.photoIds)) setPhotoIds(data.photoIds);
    if (Array.isArray(data.reviews)) setReviews(data.reviews);
    setLastSync(new Date().toISOString());
  };

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setError('');
    setPhotos([]);
    setPhotoIds([]);
    setReviews([]);
    fetch(`/api/trip-content?admin=1&slug=${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || 'تعذر تحميل المحتوى.');
        return payload as Content;
      })
      .then((payload) => {
        if (!alive) return;
        apply(payload);
      })
      .catch((reason: unknown) => {
        if (alive) setError(reason instanceof Error ? reason.message : 'تعذر تحميل المحتوى.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(null);
      if (event.key === 'ArrowLeft') setLightbox((current) => (current === null ? null : (current + 1) % Math.max(1, photos.length)));
      if (event.key === 'ArrowRight') setLightbox((current) => (current === null ? null : (current - 1 + Math.max(1, photos.length)) % Math.max(1, photos.length)));
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [lightbox, photos.length]);

  async function post(payload: Record<string, unknown>): Promise<Content> {
    const response = await fetch('/api/trip-content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, ...payload }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'تعذر تنفيذ الإجراء.');
    return data as Content;
  }

  async function act(payload: Record<string, unknown>, message: string): Promise<boolean> {
    setBusy(true);
    setError('');
    try {
      apply(await post(payload));
      toast.success(message);
      return true;
    } catch (reason) {
      const text = reason instanceof Error ? reason.message : 'تعذر تنفيذ الإجراء.';
      setError(text);
      toast.error(text);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function uploadFiles(files: File[]) {
    const images = files.filter((file) => file.type.startsWith('image/'));
    if (!images.length) {
      toast.error('اختاري ملفات صور (JPEG / PNG / WebP).');
      return;
    }
    setUploading(true);
    setError('');
    let uploaded = 0;
    const failures: string[] = [];
    for (const file of images) {
      try {
        const photo = await compressPhoto(file);
        apply(await post({ action: 'photo', photo }));
        uploaded += 1;
      } catch (reason) {
        failures.push(`${file.name}: ${reason instanceof Error ? reason.message : 'فشل الرفع'}`);
      }
    }
    setUploading(false);
    if (uploaded) toast.success(`تم رفع ${formatInt(uploaded)} صورة إلى معرض الرحلة.`);
    if (failures.length) {
      const text = failures.length === 1 ? failures[0] : `${failures[0]} — و${formatInt(failures.length - 1)} ملفات أخرى`;
      setError(text);
      toast.error(text);
    }
  }

  const pendingCount = reviews.filter((review) => !review.approved).length;
  const avgRating = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;

  const distribution = useMemo(
    () => [5, 4, 3, 2, 1].map((rating) => ({ rating, count: reviews.filter((review) => review.rating === rating).length })),
    [reviews],
  );

  const visibleReviews = useMemo(() => {
    const term = reviewQuery.trim();
    return reviews.filter((review) => {
      if (reviewTab === 'pending' && review.approved) return false;
      if (reviewTab === 'approved' && !review.approved) return false;
      if (term && !`${review.name} ${review.text}`.includes(term)) return false;
      return true;
    });
  }, [reviews, reviewTab, reviewQuery]);

  const currentIndex = trips.findIndex((trip) => trip.slug === slug);
  const currentTrip = trips[currentIndex];

  const moveTrip = (delta: number) => {
    if (!trips.length) return;
    const next = (currentIndex + delta + trips.length) % trips.length;
    setSlug(trips[next].slug);
  };

  const askDeletePhoto = (index: number) => {
    const id = photoIds[index];
    if (!id) {
      toast.error('تعذر تحديد الصورة. أعيدي تحميل الصفحة.');
      return;
    }
    setDeleteTarget({ kind: 'photo', id, label: `الصورة رقم ${index + 1}` });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    if (target.kind === 'photo') {
      const ok = await act({ action: 'removePhoto', id: target.id }, 'تم حذف الصورة من المعرض.');
      if (ok) setLightbox(null);
    } else {
      await act({ action: 'deleteReview', id: target.id }, 'تم حذف التقييم نهائيًا.');
    }
    setDeleteTarget(null);
  };

  if (!trips.length) {
    return (
      <div className="card grid place-items-center gap-2 p-14 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-muted text-ink-soft"><Icon name="image" size={26} /></span>
        <p className="text-sm font-extrabold">لا توجد رحلات بعد</p>
        <p className="text-xs text-ink-soft">أضيفي رحلة أولًا من صفحة الرحلات لتظهر هنا.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="hero-card relative overflow-hidden rounded-3xl p-6 text-ivory">
        <img src="/madinah/11.webp" alt="" className="pointer-events-none absolute inset-y-0 left-0 h-full w-1/3 object-cover opacity-30" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-transparent via-pine/60 to-pine/90" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[0.72rem] font-bold text-gold-soft"><Icon name="camera" size={15} /> استوديو المحتوى</p>
            <h1 className="mt-1 font-display text-3xl text-gold-soft">صور الرحلات وآراء الزوار</h1>
            <p className="mt-1 max-w-2xl text-[0.82rem] text-ivory/70">
              أضيفي صورًا عالية الجودة، وراجعي تقييمات الزوار قبل نشرها. كل تعديل يظهر مباشرة في صفحة الرحلة.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[0.68rem]">
              <span className="rounded-full bg-white/10 px-2.5 py-1 font-bold">{formatInt(photos.length)} صورة</span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 font-bold">{formatInt(reviews.length)} تقييم</span>
              {pendingCount > 0 && <span className="rounded-full bg-gold px-2.5 py-1 font-bold text-pine-deep">{formatInt(pendingCount)} بانتظار المراجعة</span>}
              <span className="rounded-full bg-white/10 px-2.5 py-1 font-bold">متوسط {avgRating.toFixed(1)} / 5</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileInput.current?.click()} disabled={uploading} className="btn btn-gold btn-sm">
              <Icon name="upload" size={14} /> {uploading ? 'جارٍ الرفع…' : 'رفع صور'}
            </button>
            <button type="button" onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })} className="btn btn-sm border border-white/20 text-ivory hover:bg-white/10">
              <Icon name="star" size={14} /> التقييمات
            </button>
          </div>
        </div>
      </section>

      <section className="card flex flex-wrap items-center gap-2 p-3.5">
        <button type="button" onClick={() => moveTrip(-1)} className="icon-btn size-9 rounded-xl" aria-label="الرحلة السابقة">
          <Icon name="chevronRight" size={16} />
        </button>
        <div className="min-w-52 flex-1">
          <label htmlFor="trip-select" className="text-[0.62rem] font-bold text-ink-soft">الرحلة الحالية</label>
          <select id="trip-select" value={slug} onChange={(event) => setSlug(event.target.value)} className="field h-10 py-0 text-[0.85rem] font-bold">
            {trips.map((trip) => (
              <option key={trip.slug} value={trip.slug}>{trip.title}</option>
            ))}
          </select>
        </div>
        <button type="button" onClick={() => moveTrip(1)} className="icon-btn size-9 rounded-xl" aria-label="الرحلة التالية">
          <Icon name="chevronLeft" size={16} />
        </button>
        <div className="ms-auto text-[0.65rem] text-ink-soft">
          <p className="font-mono" dir="ltr">{currentTrip?.slug}</p>
          {lastSync && <p>آخر تحديث {formatDateTime(lastSync)}</p>}
        </div>
      </section>

      {error && (
        <p className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[0.78rem] font-bold text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-200" role="alert">
          <Icon name="alert" size={15} /> {error}
        </p>
      )}

      <section className="card p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-[1rem] font-extrabold"><Icon name="image" size={17} className="text-gold-text" /> معرض الرحلة</h2>
            <p className="text-[0.7rem] text-ink-soft">صور أفقية واضحة · تُضغط تلقائيًا قبل الرفع</p>
          </div>
          <span className="pill bg-muted text-ink-soft">{formatInt(photos.length)} صورة</span>
        </div>

        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = '';
            if (files.length) void uploadFiles(files);
          }}
        />

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!uploading) void uploadFiles(Array.from(event.dataTransfer.files));
          }}
          className={cn(
            'mb-4 grid cursor-pointer place-items-center gap-1.5 rounded-2xl border-2 border-dashed p-6 text-center transition',
            dragging ? 'border-gold bg-gold/10' : 'border-line bg-surface-2/40 hover:border-gold/60 hover:bg-gold/5',
          )}
          onClick={() => !uploading && fileInput.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') fileInput.current?.click();
          }}
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-surface text-gold-text shadow-sm">
            <Icon name={uploading ? 'refreshClock' : 'upload'} size={20} />
          </span>
          <p className="text-[0.82rem] font-extrabold">{uploading ? 'جارٍ ضغط الصور ورفعها…' : 'اسحبي الصور هنا أو اضغطي للاختيار'}</p>
          <p className="text-[0.65rem] text-ink-soft">JPEG / PNG / WebP · حتى 15MB للصورة الأصلية · يمكن اختيار عدة صور</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="aspect-[4/3] animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : photos.length ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {photos.map((photo, index) => (
              <figure key={photoIds[index] ?? index} className="group relative overflow-hidden rounded-2xl border border-line bg-muted">
                <img src={photo} alt={`صورة ${index + 1} لـ ${currentTrip?.title ?? ''}`} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                <figcaption className="pointer-events-none absolute inset-0 flex items-start justify-between bg-gradient-to-t from-black/60 via-transparent to-black/20 p-2 opacity-0 transition group-hover:opacity-100">
                  <span className="rounded-md bg-black/50 px-1.5 py-0.5 text-[0.6rem] font-bold text-white">صورة {index + 1}</span>
                </figcaption>
                <div className="absolute inset-x-2 bottom-2 flex translate-y-2 gap-1.5 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                  <button type="button" onClick={() => setLightbox(index)} className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-white/95 py-1.5 text-[0.66rem] font-extrabold text-pine shadow-sm">
                    <Icon name="eye" size={12} /> عرض
                  </button>
                  <button type="button" onClick={() => askDeletePhoto(index)} disabled={busy} className="grid size-7 place-items-center rounded-lg bg-rose-600 text-white shadow-sm" aria-label="حذف الصورة">
                    <Icon name="trash" size={12} />
                  </button>
                </div>
              </figure>
            ))}
          </div>
        ) : (
          <div className="grid place-items-center gap-1.5 py-8 text-center">
            <Icon name="image" size={28} className="text-ink-soft/60" />
            <p className="text-sm font-extrabold">لا توجد صور لهذه الرحلة بعد</p>
            <p className="text-[0.7rem] text-ink-soft">ارفعي أول صورة لتظهر في صفحة الرحلة.</p>
          </div>
        )}
      </section>

      <section id="reviews" className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="card h-fit p-5">
          <h2 className="flex items-center gap-2 text-[1rem] font-extrabold"><Icon name="star" size={17} className="text-gold-text" /> ملخص التقييمات</h2>
          <div className="mt-3 flex items-end gap-3">
            <span className="text-4xl font-extrabold tabular-nums">{avgRating.toFixed(1)}</span>
            <div className="pb-1">
              <Stars rating={avgRating} size="text-[0.95rem]" />
              <p className="text-[0.65rem] text-ink-soft">{formatInt(reviews.length)} تقييم</p>
            </div>
          </div>
          <ul className="mt-4 space-y-1.5">
            {distribution.map((row) => (
              <li key={row.rating} className="flex items-center gap-2 text-[0.68rem]">
                <span className="w-3 font-bold tabular-nums">{row.rating}</span>
                <span className="text-gold-text">★</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-gold" style={{ width: `${percent(row.count, reviews.length)}%` }} />
                </span>
                <span className="w-6 text-end tabular-nums text-ink-soft">{formatInt(row.count)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-amber-50 p-2 dark:bg-amber-500/10">
              <p className="text-[0.6rem] font-bold text-amber-700 dark:text-amber-200">بانتظار المراجعة</p>
              <p className="text-lg font-extrabold tabular-nums text-amber-800 dark:text-amber-100">{formatInt(pendingCount)}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-2 dark:bg-emerald-500/10">
              <p className="text-[0.6rem] font-bold text-emerald-700 dark:text-emerald-200">منشورة</p>
              <p className="text-lg font-extrabold tabular-nums text-emerald-800 dark:text-emerald-100">{formatInt(reviews.length - pendingCount)}</p>
            </div>
          </div>
          <p className="mt-3 rounded-xl border border-line bg-surface-2/50 p-2.5 text-[0.64rem] leading-relaxed text-ink-soft">
            <b className="text-ink">نصيحة:</b> راجعي التقييمات بسرعة — الزوار يرون التقييمات المنشورة فقط، والتقييم الجديد يبقى مخفيًا حتى الموافقة.
          </p>
        </div>

        <div className="card p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
              {([
                ['all', 'الكل', reviews.length],
                ['pending', 'بانتظار المراجعة', pendingCount],
                ['approved', 'منشورة', reviews.length - pendingCount],
              ] as const).map(([value, label, count]) => (
                <button key={value} type="button" onClick={() => setReviewTab(value)} className={cn('chip', reviewTab === value && 'chip-active')}>
                  {label}
                  <span className={cn('grid min-w-4 place-items-center rounded-full px-1 text-[0.6rem] font-extrabold', reviewTab === value ? 'bg-black/15' : 'bg-muted')}>{formatInt(count)}</span>
                </button>
              ))}
            </div>
            <label className="relative ms-auto flex h-9 min-w-40 items-center gap-2 rounded-xl border border-line bg-surface px-2.5">
              <Icon name="search" size={13} className="text-ink-soft" />
              <input value={reviewQuery} onChange={(event) => setReviewQuery(event.target.value)} placeholder="ابحث في التقييمات…" className="w-full bg-transparent text-[0.72rem] outline-none sm:w-40" />
            </label>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-24 animate-pulse rounded-2xl bg-muted" />
              ))}
            </div>
          ) : visibleReviews.length ? (
            <ul className="space-y-2.5">
              {visibleReviews.map((review) => (
                <li key={review.id} className={cn('rounded-2xl border p-3.5', review.approved ? 'border-line' : 'border-gold/50 bg-gold/5')}>
                  <div className="flex items-start gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-pine text-[0.7rem] font-extrabold text-gold-soft">{initials(review.name)}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-extrabold">{review.name}</p>
                        <Stars rating={review.rating} size="text-[0.72rem]" />
                        <span className={cn('pill text-[0.58rem]', review.approved ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200')}>
                          {review.approved ? 'منشور' : 'بانتظار المراجعة'}
                        </span>
                      </div>
                      <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-soft">{review.text || 'بدون نص.'}</p>
                      <p className="mt-1 text-[0.6rem] text-ink-soft/70">{review.createdAt ? formatDateTime(review.createdAt) : '—'}</p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex justify-end gap-2 border-t border-line/70 pt-2">
                    {!review.approved && (
                      <button type="button" disabled={busy} onClick={() => void act({ action: 'approve', id: review.id }, 'تم نشر التقييم ليظهر للزوار.')} className="btn btn-sm bg-pine text-gold-soft dark:bg-gold dark:text-pine-deep">
                        <Icon name="check" size={13} /> نشر التقييم
                      </button>
                    )}
                    <button type="button" disabled={busy} onClick={() => setDeleteTarget({ kind: 'review', id: review.id, label: `تقييم ${review.name}` })} className="btn btn-soft btn-sm text-rose-600 dark:text-rose-300">
                      <Icon name="trash" size={13} /> حذف
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="grid place-items-center gap-1.5 py-10 text-center">
              <Icon name="star" size={26} className="text-ink-soft/50" />
              <p className="text-sm font-extrabold">لا توجد تقييمات مطابقة</p>
              <p className="text-[0.7rem] text-ink-soft">جرّبي تبويبًا آخر أو امسحي البحث.</p>
            </div>
          )}
        </div>
      </section>

      {lightbox !== null && photos[lightbox] && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-pine-deep/85 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="معاينة الصورة">
          <button type="button" onClick={() => setLightbox(null)} className="absolute inset-0" aria-label="إغلاق المعاينة" />
          <div className="relative z-10 w-full max-w-4xl">
            <div className="mb-2 flex items-center justify-between text-ivory">
              <span className="text-[0.78rem] font-bold">صورة {lightbox + 1} من {formatInt(photos.length)}</span>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => askDeletePhoto(lightbox)} disabled={busy} className="icon-btn icon-btn-dark size-8" aria-label="حذف الصورة"><Icon name="trash" size={14} /></button>
                <button type="button" onClick={() => setLightbox(null)} className="icon-btn icon-btn-dark size-8" aria-label="إغلاق"><Icon name="close" size={15} /></button>
              </div>
            </div>
            <img src={photos[lightbox]} alt={`صورة ${lightbox + 1}`} className="max-h-[74vh] w-full rounded-2xl object-contain" />
            <div className="mt-3 flex justify-center gap-2">
              <button type="button" onClick={() => setLightbox((lightbox - 1 + photos.length) % photos.length)} className="btn btn-sm border border-white/20 text-ivory hover:bg-white/10"><Icon name="chevronRight" size={14} /> السابقة</button>
              <button type="button" onClick={() => setLightbox((lightbox + 1) % photos.length)} className="btn btn-sm border border-white/20 text-ivory hover:bg-white/10">التالية <Icon name="chevronLeft" size={14} /></button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        title={deleteTarget?.kind === 'photo' ? 'حذف الصورة؟' : 'حذف التقييم؟'}
        message={deleteTarget?.kind === 'photo' ? `${deleteTarget.label} ستُحذف من معرض الرحلة نهائيًا. لا يمكن التراجع.` : `${deleteTarget?.label ?? ''} سيُحذف نهائيًا من قاعدة البيانات.`}
        confirmLabel="حذف نهائي"
        busy={busy}
      />
    </div>
  );
}

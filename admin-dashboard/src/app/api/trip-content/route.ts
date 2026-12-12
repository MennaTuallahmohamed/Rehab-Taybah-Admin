import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase/server';
import { authorized } from '@/lib/guard';

const PHOTO_LIMIT = 900_000;

const str = (value: unknown) => (typeof value === 'string' ? value : '');

function stamp(value: unknown): string {
  const candidate = value as { toDate?: () => Date } | undefined;
  if (candidate && typeof candidate.toDate === 'function') return candidate.toDate().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return new Date(value).toISOString();
  return '';
}

async function loadContent(slug: string, includePending: boolean) {
  const [gallery, reviews] = await Promise.all([
    adminDb.collection('gallery').where('tripSlug', '==', slug).get(),
    adminDb.collection('reviews').where('tripSlug', '==', slug).get(),
  ]);

  const photoDocs = gallery.docs.filter((doc) => typeof doc.data().url === 'string');
  const reviewList = reviews.docs
    .map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: str(data.name) || str(data.visitorName) || 'زائر',
        rating: Math.max(1, Math.min(5, Number(data.rating) || 5)),
        text: str(data.text) || str(data.comment),
        approved: data.approved === true,
        createdAt: stamp(data.createdAt),
      };
    })
    .filter((review) => includePending || review.approved)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    photos: photoDocs.map((doc) => str(doc.data().url)),
    photoIds: photoDocs.map((doc) => doc.id),
    reviews: reviewList,
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug') || '';
  const includePending = url.searchParams.get('admin') === '1';

  if (!slug || slug.length > 200 || slug.includes('/')) {
    return NextResponse.json({ error: 'رابط الرحلة غير صالح.' }, { status: 400 });
  }
  if (includePending && !(await authorized())) {
    return NextResponse.json({ error: 'غير مصرح.' }, { status: 403 });
  }

  try {
    return NextResponse.json(await loadContent(slug, includePending));
  } catch {
    return NextResponse.json({ error: 'تعذر تحميل المحتوى.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await authorized())) return NextResponse.json({ error: 'غير مصرح.' }, { status: 403 });
  const origin = request.headers.get('origin');
  if (origin && new URL(request.url).origin !== origin) {
    return NextResponse.json({ error: 'طلب غير موثوق.' }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'بيانات غير صالحة.' }, { status: 400 });
  }

  const slug = str(body.slug).trim();
  const action = str(body.action);
  if (!slug || slug.length > 200 || slug.includes('/')) {
    return NextResponse.json({ error: 'رابط الرحلة غير صالح.' }, { status: 400 });
  }

  try {
    if (action === 'photo') {
      const photo = str(body.photo);
      const isImage = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo);
      if (!isImage) return NextResponse.json({ error: 'صيغة الصورة غير مدعومة.' }, { status: 400 });
      if (photo.length > PHOTO_LIMIT) {
        return NextResponse.json({ error: 'حجم الصورة كبير جدًا بعد المعالجة. جرّبي صورة أصغر.' }, { status: 413 });
      }
      await adminDb.collection('gallery').add({
        tripSlug: slug,
        url: photo,
        source: 'admin',
        createdAt: FieldValue.serverTimestamp(),
      });
    } else if (action === 'removePhoto') {
      const id = str(body.id);
      if (!id || id.includes('/')) return NextResponse.json({ error: 'معرّف الصورة غير صالح.' }, { status: 400 });
      const doc = await adminDb.collection('gallery').doc(id).get();
      if (!doc.exists || doc.data()?.tripSlug !== slug) {
        return NextResponse.json({ error: 'الصورة غير موجودة.' }, { status: 404 });
      }
      await doc.ref.delete();
    } else if (action === 'approve' || action === 'deleteReview') {
      const id = str(body.id);
      if (!id || id.includes('/')) return NextResponse.json({ error: 'معرّف التقييم غير صالح.' }, { status: 400 });
      const ref = adminDb.collection('reviews').doc(id);
      const doc = await ref.get();
      if (!doc.exists || doc.data()?.tripSlug !== slug) {
        return NextResponse.json({ error: 'التقييم غير موجود.' }, { status: 404 });
      }
      if (action === 'approve') {
        await ref.set({ approved: true, approvedAt: FieldValue.serverTimestamp() }, { merge: true });
      } else {
        await ref.delete();
      }
    } else {
      return NextResponse.json({ error: 'إجراء غير معروف.' }, { status: 400 });
    }

    return NextResponse.json({ ok: true, ...(await loadContent(slug, true)) });
  } catch {
    return NextResponse.json({ error: 'تعذر تنفيذ الإجراء. حاولي مجددًا.' }, { status: 500 });
  }
}

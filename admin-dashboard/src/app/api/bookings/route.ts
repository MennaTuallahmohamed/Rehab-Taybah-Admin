import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/server';
import { authorized } from '@/lib/guard';

const STATUSES = new Set(['pending', 'confirmed', 'waiting_list', 'in_progress', 'completed', 'cancelled', 'rejected']);

const MESSAGES: Record<string, { title: string; body: string }> = {
  confirmed: { title: 'تم تأكيد حجزك', body: 'يسعدنا تأكيد حجزك. نراك قريبًا في المدينة المنورة.' },
  waiting_list: { title: 'أنت في قائمة الانتظار', body: 'سنبلغك فور توفر مقعد مناسب لحجزك.' },
  in_progress: { title: 'رحلتك بدأت', body: 'نتمنى لك رحلة مباركة وممتعة معنا.' },
  completed: { title: 'شكرًا لرحلتك', body: 'نسعد بخدمتك دائمًا، وننتظر تقييمك لتجربتك.' },
  cancelled: { title: 'تم إلغاء الحجز', body: 'تم إلغاء حجزك بناءً على طلبك أو ظروف الرحلة. نعتذر عن أي إزعاج.' },
  rejected: { title: 'تعذر تأكيد الحجز', body: 'نعتذر، لم نتمكن من تأكيد الحجز الحالي. تواصلي معنا لترتيب بديل مناسب.' },
};

export async function PATCH(request: Request) {
  if (!(await authorized())) return new NextResponse(null, { status: 403 });
  if (request.headers.get('origin') && new URL(request.url).origin !== request.headers.get('origin')) {
    return new NextResponse(null, { status: 403 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = String(body.id ?? '');
    if (!id || id.length > 200 || id.includes('/')) return new NextResponse(null, { status: 400 });

    const patch: Record<string, unknown> = { updatedAt: new Date().toISOString() };

    if (body.status !== undefined) {
      const status = String(body.status);
      if (!STATUSES.has(status)) return new NextResponse(null, { status: 400 });
      patch.status = status;
    }
    if (body.paid !== undefined) {
      const paid = Number(body.paid);
      if (!Number.isFinite(paid) || paid < 0 || paid > 1_000_000) return new NextResponse(null, { status: 400 });
      patch.paid = paid;
    }
    if (body.adminNote !== undefined) {
      if (typeof body.adminNote !== 'string' || body.adminNote.length > 2000) return new NextResponse(null, { status: 400 });
      patch.adminNote = body.adminNote;
    }

    if (Object.keys(patch).length === 1) return new NextResponse(null, { status: 400 });

    const ref = adminDb.collection('bookings').doc(id);
    const snapshot = await ref.get();
    if (!snapshot.exists) return new NextResponse(null, { status: 404 });
    const booking = snapshot.data() ?? {};

    if (typeof patch.paid === 'number') {
      const total = Number(booking.total ?? booking.totalSAR ?? 0);
      patch.paymentStatus = total > 0 && Number(patch.paid) >= total ? 'paid' : Number(patch.paid) > 0 ? 'partial' : 'unpaid';
    }

    const batch = adminDb.batch();
    batch.set(ref, patch, { merge: true });

    const status = typeof patch.status === 'string' ? patch.status : '';
    const userId = String(booking.userId ?? '');
    if (status && userId && MESSAGES[status]) {
      batch.set(adminDb.collection('notifications').doc(), {
        userId,
        title: MESSAGES[status].title,
        message: MESSAGES[status].body,
        body: MESSAGES[status].body,
        read: false,
        bookingId: id,
        createdAt: new Date().toISOString(),
      });
    }

    await batch.commit();
    return NextResponse.json({ ok: true, id, patch });
  } catch {
    return new NextResponse(null, { status: 500 });
  }
}

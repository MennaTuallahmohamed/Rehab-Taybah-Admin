'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';

export function AdminLogin() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.02fr_1fr]">
      <section className="relative order-2 hidden overflow-hidden bg-pine lg:order-1 lg:block">
        <img src="/madinah/3.webp" alt="المسجد النبوي" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-pine-deep via-pine-deep/70 to-pine/30" />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 25% 20%, rgb(197 164 109 / .35), transparent 55%)' }} />
        <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl border border-gold/40 bg-gold/10">
              <svg width="28" height="28" viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="20" fill="none" stroke="#C5A46D" strokeWidth="1.4" opacity=".8" />
                <path d="M12 32h20M14 32V24c0-5 4-7 8-10 4 3 8 5 8 10v8M22 14V9M8 32V17m28 15V17" fill="none" stroke="#F6E7C1" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <div className="leading-tight text-ivory">
              <p className="font-display text-2xl text-gold-soft">مزارات المدينة</p>
              <p className="text-[0.72rem] text-ivory/60">تجربة الزيارة… بحضور مروة</p>
            </div>
          </div>

          <div className="max-w-lg">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/5 px-4 py-1.5 text-[0.75rem] font-bold text-gold-soft backdrop-blur">
              <Icon name="sparkles" size={14} /> لوحة الجيل الجديد
            </p>
            <h1 className="font-display text-4xl leading-[1.35] text-ivory xl:text-5xl">
              كل ما تحتاجه رحلة الزائر،
              <br />
              <span className="gold-gradient-text">بين يديكِ في مكان واحد.</span>
            </h1>
            <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-ivory/70">
              حجوزات، رحلات، مزارات، تقييمات وتقارير حيّة — لوحة واحدة صُممت لتمنحكِ السيطرة والهدوء.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { value: '18', label: 'قسمًا متكاملًا' },
                { value: 'ثانية', label: 'مزامنة Firebase' },
                { value: '100%', label: 'صلاحيات محمية' },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur">
                  <p className="font-display text-xl text-gold-soft">{item.value}</p>
                  <p className="mt-0.5 text-[0.68rem] text-ivory/55">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="max-w-md border-r-2 border-gold/50 pr-4 text-[0.8rem] leading-relaxed text-ivory/55">
            «الضيافة عندنا ليست خدمة… بل أثر يبقى في قلب الزائر.»
          </p>
        </div>
      </section>

      <section className="relative order-1 flex items-center justify-center px-4 py-10 lg:order-2 lg:px-8">
        <div className="pointer-events-none absolute inset-0 lg:hidden">
          <img src="/madinah/3.webp" alt="" className="h-full w-full object-cover opacity-15" />
          <div className="absolute inset-0 bg-bg/80" />
        </div>

        <div className="relative w-full max-w-md">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <span className="grid size-11 place-items-center rounded-2xl bg-pine text-gold-soft">
              <Icon name="mapPin" size={22} />
            </span>
            <div className="leading-tight">
              <p className="font-display text-xl text-pine dark:text-gold-soft">مزارات المدينة</p>
              <p className="text-[0.68rem] text-ink-soft">لوحة تحكم مروة</p>
            </div>
          </div>

          <div className="card relative overflow-hidden p-7 sm:p-9">
            <div className="pointer-events-none absolute -left-16 -top-16 size-40 rounded-full bg-gold/15 blur-2xl" />
            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-[0.68rem] font-extrabold text-gold-text">
                <Icon name="shield" size={13} /> دخول آمن للمسؤولة
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight">أهلًا بعودتك، مروة</h2>
              <p className="mt-1.5 text-[0.88rem] text-ink-soft">سجّلي الدخول لتكملي إدارة رحلات اليوم.</p>

              <form
                className="mt-7 space-y-4"
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (busy) return;
                  const form = new FormData(event.currentTarget);
                  setBusy(true);
                  setError('');
                  try {
                    const res = await fetch('/api/session', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(Object.fromEntries(form)),
                    });
                    if (!res.ok) throw new Error('INVALID');
                    window.location.reload();
                  } catch {
                    setError('تعذر الدخول. تأكدي من البريد وكلمة المرور والاتصال.');
                    setBusy(false);
                  }
                }}
              >
                <label className="block">
                  <span className="field-label">البريد الإلكتروني</span>
                  <span className="relative block">
                    <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-ink-soft/60">
                      <Icon name="mail" size={17} />
                    </span>
                    <input required name="email" type="email" placeholder="marwa@example.com" className="field h-12 pe-10" dir="ltr" autoComplete="email" />
                  </span>
                </label>

                <label className="block">
                  <span className="field-label">كلمة المرور</span>
                  <span className="relative block">
                    <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-ink-soft/60">
                      <Icon name="lock" size={17} />
                    </span>
                    <input
                      required
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="field h-12 px-10"
                      dir="ltr"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute inset-y-0 left-2 grid place-items-center rounded-lg px-2 text-ink-soft transition hover:text-gold-text"
                      aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    >
                      <Icon name="eye" size={17} />
                    </button>
                  </span>
                </label>

                {error && (
                  <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[0.78rem] font-bold text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                    <Icon name="alert" size={15} className="mt-0.5 shrink-0" />
                    {error}
                  </p>
                )}

                <button type="submit" disabled={busy} className="btn btn-pine h-12 w-full text-[0.92rem]">
                  {busy ? (
                    <>
                      <span className="spin grid size-4 place-items-center rounded-full border-2 border-current border-t-transparent" />
                      جارٍ الدخول…
                    </>
                  ) : (
                    <>
                      الدخول إلى اللوحة
                      <Icon name="arrowLeft" size={17} />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 flex items-center gap-2 text-[0.68rem] text-ink-soft">
                <Icon name="shield" size={14} className="text-accent" />
                جلسة محمية لمدة 5 أيام على هذا الجهاز.
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-[0.65rem] text-ink-soft/70">© 2026 مزارات المدينة · صُنع بعناية لرحاب طيبة</p>
        </div>
      </section>
    </main>
  );
}

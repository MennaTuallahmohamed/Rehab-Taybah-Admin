'use client';

import { useEffect } from 'react';
import { Icon } from '@/components/ui/Icon';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="card w-full max-w-lg p-8 text-center">
        <span className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
          <Icon name="alert" size={30} />
        </span>
        <h1 className="text-xl font-extrabold">حدث خطأ غير متوقع</h1>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">
          تعذّر عرض هذه الصفحة. غالبًا المشكلة مؤقتة في الاتصال بقاعدة البيانات.
        </p>
        {error.digest && <p className="mt-2 font-mono text-[0.65rem] text-ink-soft/70">رمز الخطأ: {error.digest}</p>}
        <div className="mt-5 flex justify-center gap-2">
          <button type="button" onClick={reset} className="btn btn-pine">
            <Icon name="refresh" size={15} /> حاولي مجددًا
          </button>
          <button type="button" onClick={() => window.location.assign('/')} className="btn btn-soft">
            <Icon name="home" size={15} /> الرئيسية
          </button>
        </div>
      </div>
    </div>
  );
}

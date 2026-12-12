import type { Metadata } from 'next';
import { Aref_Ruqaa, Tajawal } from 'next/font/google';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/AppShell';
import { AdminLogin } from '@/components/AdminLogin';
import { ToastProvider } from '@/components/ui/Toast';
import { getShellData } from '@/lib/analytics';
import { currentAdmin } from '@/lib/guard';
import { themeScript } from '@/lib/theme';
import './globals.css';

const tajawal = Tajawal({ subsets: ['arabic', 'latin'], weight: ['400', '500', '700', '800'], variable: '--font-tajawal', display: 'swap' });
const arefRuqaa = Aref_Ruqaa({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-aref', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'لوحة تحكم مروة', template: '%s | لوحة تحكم مروة' },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await currentAdmin();
  const shell = admin ? await getShellData() : { counts: { bookingsPending: 0, reviewsPending: 0, notificationsUnread: 0 }, notifications: [] };

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning className={`${tajawal.variable} ${arefRuqaa.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        {admin ? (
          <ToastProvider>
            <AppShell adminEmail={admin.email} counts={shell.counts} notifications={shell.notifications}>
              {children}
            </AppShell>
          </ToastProvider>
        ) : (
          <AdminLogin />
        )}
      </body>
    </html>
  );
}

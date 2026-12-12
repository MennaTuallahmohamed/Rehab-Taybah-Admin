import type { Metadata } from 'next';
import { DashboardView } from '@/components/DashboardView';
import { getDashboardData } from '@/lib/analytics';

export const metadata: Metadata = { title: 'نظرة عامة' };

export default async function DashboardPage() {
  const data = await getDashboardData();
  return <DashboardView data={data} />;
}

import type { Metadata } from 'next';
import { ReportsView } from '@/components/ReportsView';
import { getReportsData } from '@/lib/analytics';

export const metadata: Metadata = { title: 'التقارير والتحليلات' };

export default async function ReportsPage() {
  const data = await getReportsData();
  return <ReportsView data={data} />;
}

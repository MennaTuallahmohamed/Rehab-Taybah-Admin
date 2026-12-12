import { notFound } from 'next/navigation';
import { modules } from '@/lib/modules';
import { getCollectionRows, getLookups } from '@/services/admin';
import { serializeRow } from '@/lib/serialize';
import { PageTitle } from '@/components/PageTitle';
import { DataManager } from '@/components/DataManager';

export async function ModuleScreen({ module }: { module: string }) {
  const def = modules[module];
  if (!def) notFound();

  let rows = await getCollectionRows(def.collection);
  if (def.collection === 'users') {
    rows = rows.filter((row) => row.role !== 'super_admin' && row.role !== 'admin');
  }
  const needsLookups = Boolean(def.needsTrips || def.needsCategories || def.needsPlaces);
  const lookups = needsLookups ? await getLookups() : { trips: [], categories: [], places: [] };

  return (
    <>
      <PageTitle title={def.title} subtitle={def.subtitle} />
      <DataManager def={def} rows={rows.map(serializeRow)} lookups={lookups} />
    </>
  );
}

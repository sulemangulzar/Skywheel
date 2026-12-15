import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Catalog, CatalogSkeleton } from '@/components/catalog';
import { getPublicProducts } from '@/lib/server-catalog';

export const metadata: Metadata = {
  title: 'Shop tyres, wheels & accessories',
  description: 'Explore the SkyWheel illustrative collection of tyres, alloy wheels, and wheel accessories. Compare specifications and sample prices in PKR.',
};

export default async function ShopPage() {
  const products = await getPublicProducts({ page_size: 100 });
  return <Suspense fallback={<CatalogSkeleton />}><Catalog initialProducts={products} /></Suspense>;
}

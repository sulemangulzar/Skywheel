import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Catalog, CatalogSkeleton } from '@/components/catalog';
import { categories } from '@/lib/products';
import { getPublicProducts } from '@/lib/server-catalog';

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return categories.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const collection = categories.find((item) => item.slug === category);
  if (!collection) notFound();
  return { title: `Shop ${collection.name}`, description: collection.description };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const collection = categories.find((item) => item.slug === category);
  if (!collection) notFound();
  const products = await getPublicProducts({ category: collection.slug, page_size: 100 });
  return <Suspense fallback={<CatalogSkeleton />}><Catalog category={collection.slug} initialProducts={products} /></Suspense>;
}

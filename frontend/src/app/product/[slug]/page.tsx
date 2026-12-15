import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublicProduct, getPublicProducts } from '@/lib/server-catalog';
import { ProductDetails } from './product-details';

type Props = { params: Promise<{ slug: string }> };


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  if (!product) notFound();
  return {
    title: [product.brand, product.name, product.size].filter(Boolean).join(' — '),
    description: product.description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  if (!product) notFound();
  const relatedProducts = (await getPublicProducts({ category: product.category, page_size: 5 }))
    .filter((item) => item.id !== product.id)
    .slice(0, 4);
  return <ProductDetails key={product.id} product={product} relatedProducts={relatedProducts} />;
}

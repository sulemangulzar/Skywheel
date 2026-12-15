import type { ApiPublicProduct, ApiPublicProductPage } from "./api";
import type { Category, Product } from "./products";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1").replace(/\/+$/, "");

function mapCategory(value: string): Category {
  const category = value.toLowerCase();
  if (category.includes("oil")) return "oils";
  if (category.includes("wheel")) return "wheels";
  if (category.includes("accessor")) return "accessories";
  return "tyres";
}

export function mapApiProduct(item: ApiPublicProduct): Product {
  const category = mapCategory(item.category);
  const tyre = item.tyre_specification;
  const size = tyre?.width && tyre.profile && tyre.rim_size
    ? `${tyre.width}/${tyre.profile} R${tyre.rim_size}`
    : "";
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    brand: item.brand ?? "",
    category,
    price: Number(item.sell_price),
    size,
    description: item.description ?? "",
    inStock: item.in_stock,
    images: item.images.map((image) => image.image_url),
    specs: {},
    rating: 0,
    reviews: 0,
    unit: category === "wheels" ? "set" : category === "accessories" ? "kit" : "tyre",
  };
}

export async function getPublicProducts(params: Record<string, string | number | undefined> = {}): Promise<Product[]> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && String(value).trim()) query.set(key, String(value));
  }
  const response = await fetch(`${API_URL}/products${query.toString() ? `?${query}` : ""}`, {
    next: { revalidate: 60 },
  });
  if (!response.ok) throw new Error(`Public products request failed (${response.status})`);
  const page = await response.json() as ApiPublicProductPage;
  return page.items.map(mapApiProduct);
}

export async function getPublicProduct(slug: string): Promise<Product | null> {
  const response = await fetch(`${API_URL}/products/${encodeURIComponent(slug)}`, {
    next: { revalidate: 60 },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Public product request failed (${response.status})`);
  return mapApiProduct(await response.json() as ApiPublicProduct);
}

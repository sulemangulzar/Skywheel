"use client";

import Link from "next/link";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { LoadingOverlay, LoadingRows } from "@/components/loading-shimmer";
import {
  adminBrands,
  adminCategories,
  adminProducts,
  adminRestoreSession,
  adminSuppliers,
  adminTyreSpecification,
  createAdminProduct,
  createAdminTyreSpecification,
  deleteAdminProduct,
  setAdminProductStatus,
  updateAdminProduct,
  updateAdminTyreSpecification,
  type AdminPage,
  type AdminProduct,
  type AdminSupplier,
  type ApiBrand,
  type ApiCategory,
} from "@/lib/api";

// Keep the form explicit: the backend remains the source of truth for validation.
type ProductForm = {
  code: string;
  name: string;
  description: string;
  cost_price: string;
  market_price: string;
  sell_price: string;
  quantity: string;
  alert_quantity: string;
  category_id: string;
  brand_id: string;
  supplier_id: string;
};

const emptyForm: ProductForm = {
  code: "",
  name: "",
  description: "",
  cost_price: "0",
  market_price: "",
  sell_price: "0",
  quantity: "0",
  alert_quantity: "5",
  category_id: "",
  brand_id: "",
  supplier_id: "",
};

type TyreSpecForm = {
  width: string;
  profile: string;
  rim_size: string;
  load_index: string;
  speed_rating: string;
};

const emptyTyreSpec: TyreSpecForm = {
  width: "",
  profile: "",
  rim_size: "",
  load_index: "",
  speed_rating: "",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-paper"><div className="container-shell py-8 sm:py-10"><div className="shimmer h-10 w-48 rounded" /></div></main>}>
      <ProductsContent />
    </Suspense>
  );
}

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<AdminPage<AdminProduct> | null>(null);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [brands, setBrands] = useState<ApiBrand[]>([]);
  const [suppliers, setSuppliers] = useState<AdminSupplier[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [tyreSpec, setTyreSpec] = useState<TyreSpecForm>(emptyTyreSpec);
  const [hasExistingSpec, setHasExistingSpec] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [page, setPage] = useState(() => {
    const raw = Number(searchParams.get("page") ?? "1");
    return Number.isFinite(raw) && raw >= 1 ? raw : 1;
  });
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    router.replace(query ? `/control-center/products?${query}` : "/control-center/products", {
      scroll: false,
    });
  }, [search, page, router]);

  async function loadProducts() {
    setProducts(
      await adminProducts({ search: search || undefined, page, page_size: 20 }),
    );
  }

  useEffect(() => {
    adminRestoreSession()
      .then(() => Promise.all([adminCategories(), adminBrands(), adminSuppliers()]))
      .then(([c, b, s]) => {
        setCategories(c);
        setBrands(b);
        setSuppliers(s);
      })
      .catch(() => router.replace("/control-center/login"));
  }, [router]);

  useEffect(() => {
    if (!categories.length && !brands.length && !suppliers.length) return;
    void adminProducts({ search: search || undefined, page, page_size: 20 })
      .then(setProducts)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Unable to load products"),
      );
  }, [search, page, categories.length, brands.length, suppliers.length]);

  async function edit(product: AdminProduct) {
    setEditing(product.id);
    setForm({
      code: product.code,
      name: product.name,
      description: product.description ?? "",
      cost_price: String(product.cost_price),
      market_price:
        product.market_price == null ? "" : String(product.market_price),
      sell_price: String(product.sell_price),
      quantity: String(product.quantity),
      alert_quantity: String(product.alert_quantity),
      category_id: product.category_id,
      brand_id: product.brand_id ?? "",
      supplier_id: product.supplier_id ?? "",
    });
    setTyreSpec(emptyTyreSpec);
    setHasExistingSpec(false);
    if (product.category.toLowerCase().includes("tyre")) {
      const specData = await adminTyreSpecification(product.id).catch(() => null);
      if (specData) {
        setHasExistingSpec(true);
        setTyreSpec({
          width: specData.width != null ? String(specData.width) : "",
          profile: specData.profile != null ? String(specData.profile) : "",
          rim_size: specData.rim_size != null ? String(specData.rim_size) : "",
          load_index: specData.load_index ?? "",
          speed_rating: specData.speed_rating ?? "",
        });
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setMutating(true);
    const payload = {
      ...form,
      cost_price: Number(form.cost_price),
      market_price: form.market_price ? Number(form.market_price) : null,
      sell_price: Number(form.sell_price),
      quantity: Number(form.quantity),
      alert_quantity: Number(form.alert_quantity),
      brand_id: form.brand_id || null,
      supplier_id: form.supplier_id || null,
    };
    try {
      const savedProduct = editing
        ? await updateAdminProduct(editing, payload)
        : await createAdminProduct({ ...payload, is_active: true });

      const selectedCategory = categories.find((c) => c.id === form.category_id);
      const isTyre = selectedCategory?.name.toLowerCase().includes("tyre") ?? false;
      const hasSpecValues =
        tyreSpec.width ||
        tyreSpec.profile ||
        tyreSpec.rim_size ||
        tyreSpec.load_index ||
        tyreSpec.speed_rating;

      if (isTyre && (hasSpecValues || hasExistingSpec)) {
        const specPayload = {
          width: tyreSpec.width ? Number(tyreSpec.width) : null,
          profile: tyreSpec.profile ? Number(tyreSpec.profile) : null,
          rim_size: tyreSpec.rim_size ? Number(tyreSpec.rim_size) : null,
          load_index: tyreSpec.load_index || null,
          speed_rating: tyreSpec.speed_rating || null,
        };
        if (hasExistingSpec) {
          await updateAdminTyreSpecification(savedProduct.id, specPayload);
        } else {
          await createAdminTyreSpecification(savedProduct.id, specPayload);
        }
      }

      setMessage(editing ? "Product updated" : "Product created");
      setEditing(null);
      setForm(emptyForm);
      setTyreSpec(emptyTyreSpec);
      setHasExistingSpec(false);
      await loadProducts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save product");
    } finally {
      setMutating(false);
    }
  }

  async function softDelete(id: string) {
    if (!confirm("Deactivate this product? It will remain in historical data."))
      return;
    setMutating(true);
    try {
      await deleteAdminProduct(id);
      await loadProducts();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to deactivate product",
      );
    } finally {
      setMutating(false);
    }
  }

  async function toggle(product: AdminProduct) {
    setMutating(true);
    try {
      await setAdminProductStatus(product.id, !product.is_active);
      await loadProducts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update status");
    } finally {
      setMutating(false);
    }
  }

  const selectedCategory = categories.find((c) => c.id === form.category_id);
  const isTyreCategory =
    selectedCategory?.name.toLowerCase().includes("tyre") ?? false;

  const specField = (key: keyof TyreSpecForm) => ({
    value: tyreSpec[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setTyreSpec({ ...tyreSpec, [key]: event.target.value }),
  });

  const field = (key: keyof ProductForm) => ({
    value: form[key],
    onChange: (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => setForm({ ...form, [key]: event.target.value }),
  });

  return (
    <main className="min-h-screen bg-paper">
      <div className="container-shell py-8 sm:py-10">
        <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow uppercase tracking-[.2em] text-accent">
              Control center / Catalogue
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Products
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Create, edit, deactivate and restore catalogue products.
            </p>
          </div>
          <button
            className="btn btn-outline w-full sm:w-auto"
            onClick={() => router.push("/control-center")}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to overview
          </button>
        </header>

        <section className="mt-6 rounded-xl border border-line bg-white p-5 sm:mt-8 sm:p-6">
          <h2 className="text-lg font-bold sm:text-xl">
            {editing ? "Edit product" : "Create product"}
          </h2>
          <div className="relative">
            {mutating && <LoadingOverlay label="Saving product" />}
            <form
              onSubmit={submit}
              className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
            <label className="block">
              <span className="field-label">Code</span>
              <input className="field" required {...field("code")} />
            </label>
            <label className="block">
              <span className="field-label">Name</span>
              <input className="field" required {...field("name")} />
            </label>
            <label className="block">
              <span className="field-label">Category</span>
              <select className="field" required {...field("category_id")}>
                <option value="">Select category</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">Brand</span>
              <select className="field" {...field("brand_id")}>
                <option value="">No brand</option>
                {brands.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">Supplier</span>
              <select className="field" {...field("supplier_id")}>
                <option value="">No supplier</option>
                {suppliers.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">Cost price</span>
              <input
                className="field"
                type="number"
                min="0"
                step="0.01"
                required
                {...field("cost_price")}
              />
            </label>
            <label className="block">
              <span className="field-label">Market price</span>
              <input
                className="field"
                type="number"
                min="0"
                step="0.01"
                {...field("market_price")}
              />
            </label>
            <label className="block">
              <span className="field-label">Selling price</span>
              <input
                className="field"
                type="number"
                min="0"
                step="0.01"
                required
                {...field("sell_price")}
              />
            </label>
            <label className="block">
              <span className="field-label">Quantity</span>
              <input
                className="field"
                type="number"
                min="0"
                step="0.01"
                required
                {...field("quantity")}
              />
            </label>
            <label className="block">
              <span className="field-label">Low-stock alert</span>
              <input
                className="field"
                type="number"
                min="0"
                step="1"
                required
                {...field("alert_quantity")}
              />
            </label>
            <label className="block sm:col-span-2 lg:col-span-3">
              <span className="field-label">Description</span>
              <textarea className="field min-h-24" {...field("description")} />
            </label>
            {isTyreCategory && (
              <div className="rounded-lg border border-line bg-paper/60 p-4 sm:col-span-2 lg:col-span-3">
                <p className="eyebrow uppercase tracking-[.16em] text-accent">
                  Tyre specification
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <label className="block">
                    <span className="field-label">Width</span>
                    <input
                      className="field"
                      type="number"
                      min="0"
                      placeholder="e.g. 185"
                      {...specField("width")}
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Profile</span>
                    <input
                      className="field"
                      type="number"
                      min="0"
                      placeholder="e.g. 65"
                      {...specField("profile")}
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Rim size</span>
                    <input
                      className="field"
                      type="number"
                      min="0"
                      placeholder="e.g. 15"
                      {...specField("rim_size")}
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Load index</span>
                    <input
                      className="field"
                      maxLength={10}
                      placeholder="e.g. 88"
                      {...specField("load_index")}
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Speed rating</span>
                    <input
                      className="field"
                      maxLength={10}
                      placeholder="e.g. H"
                      {...specField("speed_rating")}
                    />
                  </label>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-3">
              <button className="btn btn-primary" type="submit">
                {editing ? "Save changes" : "Create product"}
              </button>
              {editing && (
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setForm(emptyForm);
                    setTyreSpec(emptyTyreSpec);
                    setHasExistingSpec(false);
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>
            </form>
          </div>
          {(error || message) && (
            <p
              className={`mt-4 rounded p-3 text-sm font-medium ${
                error
                  ? "border border-red-200 bg-red-50 text-accent"
                  : "border border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {error ?? message}
            </p>
          )}
        </section>

        <section className="relative mt-6 rounded-xl border border-line bg-white p-4 sm:mt-8 sm:p-6">
          {mutating && <LoadingOverlay label="Updating products" />}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-bold sm:text-xl">
              Catalogue ({products?.total ?? "—"})
            </h2>
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                className="field search-input pl-10"
                placeholder="Search code or name"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          {/* Mobile card list */}
          <div className="mt-5 divide-y divide-line md:hidden">
            {products?.items.map((product) => (
              <div key={product.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{product.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {product.code} · {product.category}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      product.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-paper text-muted"
                    }`}
                  >
                    {product.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between text-sm">
                  <span className="font-bold text-ink">
                    PKR {Number(product.sell_price).toLocaleString("en-PK")}
                  </span>
                  <span className="text-xs text-muted">
                    Stock: <strong className="text-ink">{product.quantity}</strong>
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                    onClick={() => edit(product)}
                  >
                    Edit
                  </button>
                  <Link
                    className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                    href={`/control-center/products/${product.id}/images`}
                  >
                    Images
                  </Link>
                  <button
                    className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                    onClick={() => toggle(product)}
                  >
                    {product.is_active ? "Deactivate" : "Activate"}
                  </button>
                  {product.is_active && (
                    <button
                      className="btn btn-outline min-h-0 px-3 py-2 text-xs text-accent"
                      onClick={() => softDelete(product.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="mt-5 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Price</th>
                  <th className="px-3 py-3">Stock</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products?.items.map((product) => (
                  <tr key={product.id} className="hover:bg-paper/50">
                    <td className="px-3 py-4">
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-xs text-muted">{product.code}</p>
                    </td>
                    <td className="px-3 py-4">{product.category}</td>
                    <td className="px-3 py-4 font-semibold">
                      PKR {Number(product.sell_price).toLocaleString("en-PK")}
                    </td>
                    <td className="px-3 py-4">{product.quantity}</td>
                    <td className="px-3 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          product.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-paper text-muted"
                        }`}
                      >
                        {product.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                          onClick={() => edit(product)}
                        >
                          Edit
                        </button>
                        <Link
                          className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                          href={`/control-center/products/${product.id}/images`}
                        >
                          Images
                        </Link>
                        <button
                          className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                          onClick={() => toggle(product)}
                        >
                          {product.is_active ? "Deactivate" : "Activate"}
                        </button>
                        {product.is_active && (
                          <button
                            className="btn btn-outline min-h-0 px-3 py-2 text-xs text-accent"
                            onClick={() => softDelete(product.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!products && <LoadingRows count={5} />}

          {products?.items.length === 0 && (
            <p className="py-8 text-center text-sm text-muted">
              No products found.
            </p>
          )}

          {products && products.total_pages > 1 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p className="text-xs text-muted">
                Page {products.page} of {products.total_pages} · {products.total}{" "}
                products
              </p>
              <div className="flex gap-2">
                <button
                  className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </button>
                <button
                  className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                  disabled={page >= products.total_pages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

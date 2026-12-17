const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:8000/api/v1";

export type ApiProductImage = {
  id: string;
  product_id: string;
  image_url: string;
  display_order: number;
};

export type ApiPublicProduct = {
  id: string;
  name: string;
  description: string | null;
  sell_price: string | number;
  in_stock: boolean;
  category_id: string;
  category: string;
  brand: string | null;
  tyre_specification: {
    width: number | null;
    profile: number | null;
    rim_size: number | null;
    load_index: string | null;
    speed_rating: string | null;
  } | null;
  images: ApiProductImage[];
};

export type ApiPublicProductPage = {
  items: ApiPublicProduct[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  next_cursor: string | null;
};

export type ApiCategory = {
  id: string;
  name: string;
  description?: string | null;
};

export type ApiBrand = {
  id: string;
  name: string;
};


export type CheckoutItemPayload = {
  product_id: string;
  qty: number;
};

export type CheckoutPayload = {
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  delivery_address: string;
  items: CheckoutItemPayload[];
};

export type CheckoutResponse = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  delivery_address: string;
  status: string;
  total_amount: string | number;
  created_at: string;
  whatsapp_url: string | null;
  message: string | null;
};

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      credentials: "include",
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new Error(`Unable to reach the API at ${API_BASE}. Start the backend on port 8000 and check CORS_ORIGINS.`);
  }

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (typeof data?.detail === "string" && data.detail.trim()) {
        detail = data.detail;
      }
    } catch {
      // ignore non-JSON error bodies
    }
    throw new Error(detail);
  }

  return (await response.json()) as T;
}

export type PublicProductQuery = Partial<
  Record<"category" | "brand" | "width" | "profile" | "rim" | "search" | "page", string | number>
>;

const publicProductQueryKeys = [
  "category",
  "brand",
  "width",
  "profile",
  "rim",
  "search",
  "page",
] as const;

export function buildPublicProductQuery(params?: Record<string, unknown>): URLSearchParams {
  const query = new URLSearchParams();
  for (const key of publicProductQueryKeys) {
    const value = params?.[key];
    if (typeof value === "string" && value.trim()) query.set(key, value.trim());
    if (typeof value === "number" && Number.isFinite(value)) query.set(key, String(value));
  }
  return query;
}

export function fetchPublicProducts(params?: PublicProductQuery): Promise<ApiPublicProductPage> {
  const query = buildPublicProductQuery(params);
  const qs = query.toString();
  return apiFetch<ApiPublicProductPage>(`/products${qs ? `?${qs}` : ""}`);
}

export async function fetchAllPublicProducts(
  params?: Omit<PublicProductQuery, "page">
): Promise<ApiPublicProduct[]> {
  const firstPage = await fetchPublicProducts({ ...params, page: 1 });
  if (firstPage.total_pages <= 1) return firstPage.items;

  const remainingPages = await Promise.all(
    Array.from({ length: firstPage.total_pages - 1 }, (_, index) =>
      fetchPublicProducts({ ...params, page: index + 2 })
    )
  );
  return [firstPage, ...remainingPages].flatMap((page) => page.items);
}

export function fetchPublicProduct(productId: string): Promise<ApiPublicProduct> {
  return apiFetch<ApiPublicProduct>(`/products/${encodeURIComponent(productId)}`);
}

export function fetchPublicCategories(): Promise<ApiCategory[]> {
  return apiFetch<ApiCategory[]>("/categories");
}

export function fetchPublicBrands(): Promise<ApiBrand[]> {
  return apiFetch<ApiBrand[]>("/brands");
}



export function fetchTyreSpecifications(productId: string): Promise<ApiTyreSpecification> { return apiFetch<ApiTyreSpecification>(`/products/${encodeURIComponent(productId)}/tyre-specifications`); }
export function adminTyreSpecification(productId: string) { return adminFetch<ApiTyreSpecification>(`/admin/products/${encodeURIComponent(productId)}/tyre-specifications`); }
export function createAdminTyreSpecification(productId: string, payload: Omit<ApiTyreSpecification, "id" | "product_id">) { return adminFetch<ApiTyreSpecification>(`/admin/products/${encodeURIComponent(productId)}/tyre-specifications`, { method: "POST", body: JSON.stringify(payload) }); }
export function updateAdminTyreSpecification(productId: string, payload: Omit<ApiTyreSpecification, "id" | "product_id">) { return adminFetch<ApiTyreSpecification>(`/admin/products/${encodeURIComponent(productId)}/tyre-specifications`, { method: "PATCH", body: JSON.stringify(payload) }); }
export function deleteAdminTyreSpecification(productId: string) { return adminFetch<void>(`/admin/products/${encodeURIComponent(productId)}/tyre-specifications`, { method: "DELETE" }); }

export function submitCheckout(
  payload: CheckoutPayload,
  idempotencyKey?: string
): Promise<CheckoutResponse> {
  return apiFetch<CheckoutResponse>("/checkout", {
    method: "POST",
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    body: JSON.stringify(payload),
  });
}

// Access tokens are deliberately held only in this module's memory. The refresh
// token is issued by the API as an HttpOnly cookie and is never exposed to JS.
export type AdminUser = { id: string; full_name: string; email: string; role: string };
export type ManagedAdmin = AdminUser & { is_active: boolean };
export type AdminAuthResponse = { access_token: string; token_type: string; admin: AdminUser };
export type ApiTyreSpecification = { id: string; product_id: string; width?: number | null; profile?: number | null; rim_size?: number | null; load_index?: string | null; speed_rating?: string | null };
export type AdminPage<T> = { items: T[]; total: number; page: number; page_size: number; total_pages: number };
export type AdminDashboardSummary = { total_orders: number; pending_orders: number; active_products: number; low_stock_products: number; total_revenue: string | number };
export type AdminProduct = ApiPublicProduct & {
  code: string; cost_price: string | number; market_price: string | number | null;
  quantity: string | number; alert_quantity: number; brand_id: string | null;
  supplier_id: string | null; is_active: boolean; created_at: string; updated_at: string;
};
export type AdminOrder = CheckoutResponse & { items: Array<{ id: string; product_id: string; product_name: string; quantity: number; unit_price: string | number; subtotal: string | number }>; updated_at: string; status_history: Array<{ status: string; created_at: string; reason: string | null }> };
export type InventoryItem = { id: string; name: string; code: string; category_id: string; category: string; brand: string | null; quantity: number; alert_quantity: number; stock_status: string };
export type AdminSupplier = { id: string; name: string; phone: string | null; address: string | null; created_at: string; updated_at: string };

let accessToken: string | null = null;
let refreshInFlight: Promise<string> | null = null;

export function setAdminAccessToken(token: string | null): void { accessToken = token; }
export function clearAdminAccessToken(): void { accessToken = null; }

function csrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const cookie = document.cookie.split("; ").find((item) => item.startsWith("csrf_token="));
  return cookie ? decodeURIComponent(cookie.slice("csrf_token=".length)) : null;
}

async function refreshAdminAccessToken(): Promise<string> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${API_BASE}/auth/refresh`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json", ...(csrfToken() ? { "X-CSRF-Token": csrfToken() as string } : {}) },
    }).catch(() => {
      throw new Error(`Unable to reach the API at ${API_BASE}. Start the backend on port 8000 and check CORS_ORIGINS.`);
    }).then(async (response) => {
      if (!response.ok) throw new Error("Your admin session has expired");
      const data = (await response.json()) as { access_token: string };
      accessToken = data.access_token;
      return data.access_token;
    }).finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}

async function adminFetch<T>(path: string, init: RequestInit = {}, canRefresh = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const csrf = csrfToken();
  if (csrf) headers.set("X-CSRF-Token", csrf);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, credentials: "include", headers });
  } catch {
    throw new Error(`Unable to reach the API at ${API_BASE}. Start the backend on port 8000 and check CORS_ORIGINS.`);
  }
  if (response.status === 401 && canRefresh) {
    await refreshAdminAccessToken();
    return adminFetch<T>(path, init, false);
  }
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try { const data = (await response.json()) as { detail?: string }; if (data.detail) detail = data.detail; } catch { /* non-JSON response */ }
    throw new Error(detail);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function adminLogin(email: string, password: string): Promise<AdminAuthResponse> {
  const result = await apiFetch<AdminAuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  setAdminAccessToken(result.access_token);
  return result;
}
export async function adminRestoreSession(): Promise<string> { return refreshAdminAccessToken(); }
export function adminCurrentUser() { return adminFetch<AdminUser>("/auth/me"); }
export async function adminLogout(): Promise<void> {
  try { await adminFetch<void>("/auth/logout", { method: "POST" }, false); } finally { clearAdminAccessToken(); }
}

export function managedAdmins() { return adminFetch<ManagedAdmin[]>("/admin/admins"); }
export function adminDashboardSummary() { return adminFetch<AdminDashboardSummary>("/admin/dashboard/summary"); }


export function adminProducts(params: Record<string, string | number | boolean | undefined> = {}) { const query = new URLSearchParams(); Object.entries(params).forEach(([key, value]) => value !== undefined && query.set(key, String(value))); return adminFetch<AdminPage<AdminProduct>>(`/admin/products?${query}`); }
export function adminProduct(id: string) { return adminFetch<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`); }
export function createAdminProduct(payload: unknown) { return adminFetch<AdminProduct>("/admin/products", { method: "POST", body: JSON.stringify(payload) }); }
export function updateAdminProduct(id: string, payload: unknown) { return adminFetch<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) }); }
export function setAdminProductStatus(id: string, is_active: boolean) { return adminFetch<AdminProduct>(`/admin/products/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify({ is_active }) }); }
export function deleteAdminProduct(id: string) { return adminFetch<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" }); }
export function adminOrders(params: Record<string, string | number | undefined> = {}) { const query = new URLSearchParams(); Object.entries(params).forEach(([key, value]) => value !== undefined && query.set(key, String(value))); return adminFetch<AdminPage<AdminOrder>>(`/admin/orders?${query}`); }
export function createAdminOrder(payload: unknown) { return adminFetch<AdminOrder>("/admin/orders", { method: "POST", body: JSON.stringify(payload) }); }
export function adminOrder(id: string) { return adminFetch<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}`); }
export function updateAdminOrder(id: string, payload: unknown) { return adminFetch<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) }); }
export function deleteAdminOrder(id: string) { return adminFetch<void>(`/admin/orders/${encodeURIComponent(id)}`, { method: "DELETE" }); }
export function transitionAdminOrder(id: string, status: string, reason?: string) { return adminFetch<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify({ status, reason }) }); }
export function adminInventory(params: Record<string, string | number | boolean | undefined> = {}) { const query = new URLSearchParams(); Object.entries(params).forEach(([key, value]) => value !== undefined && query.set(key, String(value))); return adminFetch<AdminPage<InventoryItem>>(`/admin/inventory?${query}`); }
export function adjustAdminInventory(id: string, payload: unknown) { return adminFetch<InventoryItem>(`/admin/inventory/${encodeURIComponent(id)}/adjust`, { method: "PATCH", body: JSON.stringify(payload) }); }
export function adminCategories() { return adminFetch<ApiCategory[]>("/categories"); }
export function adminBrands() { return adminFetch<ApiBrand[]>("/admin/brands"); }
export function adminSuppliers() { return adminFetch<AdminSupplier[]>("/admin/suppliers"); }
export function createAdminBrand(payload: unknown) { return adminFetch<ApiBrand>("/admin/brands", { method: "POST", body: JSON.stringify(payload) }); }
export function updateAdminBrand(id: string, payload: unknown) { return adminFetch<ApiBrand>(`/admin/brands/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) }); }
export function deleteAdminBrand(id: string) { return adminFetch<void>(`/admin/brands/${encodeURIComponent(id)}`, { method: "DELETE" }); }
export function createAdminCategory(payload: unknown) { return adminFetch<ApiCategory>("/admin/categories", { method: "POST", body: JSON.stringify(payload) }); }
export function updateAdminCategory(id: string, payload: unknown) { return adminFetch<ApiCategory>(`/admin/categories/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) }); }
export function deleteAdminCategory(id: string) { return adminFetch<void>(`/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" }); }
export function createAdminSupplier(payload: unknown) { return adminFetch<AdminSupplier>("/admin/suppliers", { method: "POST", body: JSON.stringify(payload) }); }
export function updateAdminSupplier(id: string, payload: unknown) { return adminFetch<AdminSupplier>(`/admin/suppliers/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) }); }
export function deleteAdminSupplier(id: string) { return adminFetch<void>(`/admin/suppliers/${encodeURIComponent(id)}`, { method: "DELETE" }); }
export function uploadAdminProductImage(productId: string, file: File) { const body = new FormData(); body.append("image", file); return adminFetch<ApiProductImage>(`/admin/products/${encodeURIComponent(productId)}/images`, { method: "POST", body }); }
export function adminProductImages(productId: string) { return adminFetch<ApiProductImage[]>(`/admin/products/${encodeURIComponent(productId)}/images`); }
export function deleteAdminProductImage(productId: string, imageId: string) { return adminFetch<void>(`/admin/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`, { method: "DELETE" }); }
export function reorderAdminProductImages(productId: string, image_ids: string[]) { return adminFetch<ApiProductImage[]>(`/admin/products/${encodeURIComponent(productId)}/images/reorder`, { method: "PATCH", body: JSON.stringify({ image_ids }) }); }

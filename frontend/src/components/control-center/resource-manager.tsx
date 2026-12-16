"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoadingOverlay, LoadingRows } from "@/components/loading-shimmer";
import {
  adminBrands,
  adminCategories,
  adminRestoreSession,
  adminSuppliers,
  createAdminBrand,
  createAdminCategory,
  createAdminSupplier,
  deleteAdminBrand,
  deleteAdminCategory,
  deleteAdminSupplier,
  updateAdminBrand,
  updateAdminCategory,
  updateAdminSupplier,
  type AdminSupplier,
  type ApiBrand,
  type ApiCategory,
} from "@/lib/api";

type Resource = "brands" | "categories" | "suppliers";
type Item = ApiBrand | ApiCategory | AdminSupplier;

export function ResourceManager({ resource }: { resource: Resource }) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const label =
    resource === "brands"
      ? "Brand"
      : resource === "categories"
        ? "Category"
        : "Supplier";

  const load = useCallback(async () => {
    const nextItems = resource === "brands"
      ? await adminBrands()
      : resource === "categories"
        ? await adminCategories()
        : await adminSuppliers();
    setItems(nextItems);
    setLoaded(true);
  }, [resource]);

  useEffect(() => {
    adminRestoreSession()
      .then(load)
      .catch(() => router.replace("/control-center/login"));
  }, [load, router]);

  function startEdit(item: Item) {
    setEditing(item.id);
    setName(item.name);
    if (resource === "suppliers") {
      const supplier = item as AdminSupplier;
      setPhone(supplier.phone ?? "");
      setAddress(supplier.address ?? "");
    }
  }

  function reset() {
    setEditing(null);
    setName("");
    setPhone("");
    setAddress("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (resource === "brands") {
        if (editing) await updateAdminBrand(editing, { name });
        else await createAdminBrand({ name });
      } else if (resource === "categories") {
        if (editing) await updateAdminCategory(editing, { name });
        else await createAdminCategory({ name });
      } else {
        const payload = {
          name,
          phone: phone || null,
          address: address || null,
        };
        if (editing) await updateAdminSupplier(editing, payload);
        else await createAdminSupplier(payload);
      }
      reset();
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : `Unable to save ${label.toLowerCase()}`,
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (
      !confirm(
        `Delete this ${label.toLowerCase()}? Products may still reference it.`,
      )
    )
      return;
    try {
      if (resource === "brands") await deleteAdminBrand(id);
      else if (resource === "categories") await deleteAdminCategory(id);
      else await deleteAdminSupplier(id);
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : `Unable to delete ${label.toLowerCase()}`,
      );
    }
  }

  return (
    <main className="container-shell py-8 sm:py-10">
      <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow uppercase tracking-[.2em] text-accent">
            Control center / Catalogue
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {label}s
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Create, edit and remove catalogue {resource}.
          </p>
        </div>
        <button
          className="btn btn-outline w-full sm:w-auto"
          onClick={() => router.push("/control-center/catalogue")}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to catalogue
        </button>
      </header>

      <section className="mt-6 grid gap-6 sm:mt-8 lg:grid-cols-[360px_1fr]">
        <form
          onSubmit={submit}
          className="h-fit rounded-xl border border-line bg-white p-5 sm:p-6"
        >
          <h2 className="text-lg font-bold sm:text-xl">
            {editing ? `Edit ${label.toLowerCase()}` : `New ${label.toLowerCase()}`}
          </h2>
          <label className="mt-5 block">
            <span className="field-label">Name</span>
            <input
              className="field"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          {resource === "suppliers" && (
            <>
              <label className="mt-4 block">
                <span className="field-label">Phone</span>
                <input
                  className="field"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </label>
              <label className="mt-4 block">
                <span className="field-label">Address</span>
                <textarea
                  className="field min-h-24"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                />
              </label>
            </>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button className="btn btn-primary" disabled={busy}>
              {busy
                ? "Saving…"
                : editing
                  ? "Save changes"
                  : `Create ${label.toLowerCase()}`}
            </button>
            {editing && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={reset}
              >
                Cancel
              </button>
            )}
          </div>
          {error && (
            <p role="alert" className="mt-4 text-sm text-accent">
              {error}
            </p>
          )}
        </form>

        <section className="relative rounded-xl border border-line bg-white p-5 sm:p-6">
          {busy && <LoadingOverlay label={`Saving ${label.toLowerCase()}`} />}
          <h2 className="text-lg font-bold sm:text-xl">Existing {resource}</h2>
          <div className="mt-4 divide-y divide-line">
            {!loaded ? <LoadingRows count={4} /> : items.map((item) => (
              <div
                className="flex flex-wrap items-center justify-between gap-3 py-4"
                key={item.id}
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{item.name}</p>
                  {resource === "suppliers" && (
                    <p className="text-xs text-muted">
                      {(item as AdminSupplier).phone ?? "No phone"}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                    onClick={() => startEdit(item)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-outline min-h-0 px-3 py-2 text-xs text-accent"
                    onClick={() => remove(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {loaded && items.length === 0 && (
              <p className="py-8 text-sm text-muted">No {resource} found.</p>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { Logo } from "@/components/logo";
import { adminLogin } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await adminLogin(email, password);
      router.replace("/control-center");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col justify-between bg-ink px-4 py-10 text-white sm:px-6 sm:py-16">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Logo light />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-dark transition-colors hover:text-white"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to store
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border-t-[3px] border-accent bg-white p-6 text-ink shadow-2xl sm:p-8">
          <div className="flex items-center gap-2">
            <Lock size={14} className="text-accent" aria-hidden="true" />
            <p className="eyebrow uppercase tracking-[.2em] text-accent">
              SkyWheel Control Center
            </p>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Admin sign in
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Sign in to manage products, orders, and inventory.
          </p>

          <form onSubmit={submit} className="mt-7 space-y-5">
            <label className="block">
              <span className="field-label">Email address</span>
              <input
                className="field"
                type="email"
                autoComplete="username"
                placeholder="Enter your email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="block">
              <span className="field-label">Password</span>
              <input
                className="field"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded border border-red-200 bg-red-50 p-3 text-sm font-medium text-accent"
              >
                {error}
              </p>
            )}

            <button className="btn btn-primary w-full" disabled={busy}>
              {busy ? "Signing in…" : "Sign in to Control Center"}
            </button>
          </form>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-on-dark/60">
        SkyWheel Gujrat · Authorized personnel only
      </p>
    </main>
  );
}

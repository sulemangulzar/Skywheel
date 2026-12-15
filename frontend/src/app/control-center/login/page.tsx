"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { adminLogin } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setBusy(true);
    try { await adminLogin(email, password); router.replace("/control-center"); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to sign in"); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-ink px-6 py-16 text-white"><div className="mx-auto max-w-md rounded-2xl bg-white p-8 text-ink shadow-2xl">
    <p className="eyebrow uppercase tracking-[.2em] text-accent">SkyWheel control room</p><h1 className="mt-3 text-3xl font-bold">Admin sign in</h1>
    <form onSubmit={submit} className="mt-8 space-y-5"><label className="block"><span className="field-label">Email</span><input className="field" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label><label className="block"><span className="field-label">Password</span><input className="field" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>{error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-accent">{error}</p>}<button className="btn btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form>
  </div></main>;
}
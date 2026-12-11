import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-paper text-ink">
      <aside className="hidden lg:flex flex-col justify-between bg-ink text-white p-12">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
          <Sparkles className="text-signal" size={20} /> Sidekick
        </Link>
        <div>
          <p className="text-3xl font-semibold leading-snug max-w-sm">Break big goals into steps you can finish today.</p>
          <p className="mt-4 text-white/60 max-w-sm">Sidekick asks what you need first, remembers what you approve, and tracks how far you've come.</p>
        </div>
        <p className="text-sm text-white/40">Built for students, job seekers and founders.</p>
      </aside>
      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mt-1 text-ink/60">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-sm text-ink/70">{footer}</div>
        </div>
      </main>
    </div>
  );
}

export function Field({ label, ...props }) {
  return (
    <label className="block mb-4">
      <span className="text-sm font-medium">{label}</span>
      <input {...props} className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2.5 outline-none focus:border-signal focus:ring-2 focus:ring-signal/25" />
    </label>
  );
}

export function Alert({ kind = "error", children }) {
  if (!children) return null;
  const c = kind === "error" ? "bg-red-50 text-red-800 border-red-200" : "bg-emerald-50 text-emerald-800 border-emerald-200";
  return <div role="alert" className={`mb-4 rounded-lg border px-3 py-2 text-sm ${c}`}>{children}</div>;
}

export function Submit({ busy, children }) {
  return (
    <button disabled={busy} className="w-full rounded-lg bg-signal py-2.5 font-medium text-white hover:brightness-95 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal">
      {busy ? "Please wait…" : children}
    </button>
  );
}

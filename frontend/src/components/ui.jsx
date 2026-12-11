import { Loader2, X } from "lucide-react";
import { useEffect } from "react";

export const cx = (...a) => a.filter(Boolean).join(" ");

export const Card = ({ className, children }) => (
  <section className={cx("rounded-xl border border-line bg-surface p-5", className)}>{children}</section>
);

const V = {
  primary: "bg-signal text-white hover:brightness-95",
  ghost: "border border-line hover:bg-soft",
  danger: "border border-red-300 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950",
};
export const Btn = ({ variant = "primary", className, busy, children, ...p }) => (
  <button {...p} disabled={busy || p.disabled}
    className={cx("inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal", V[variant], className)}>
    {busy && <Loader2 size={14} className="animate-spin" />}{children}
  </button>
);

const inputCls = "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-signal focus:ring-2 focus:ring-signal/25";
export const Input = ({ label, ...p }) => (
  <label className="block"><span className="mb-1 block text-sm font-medium">{label}</span><input {...p} className={inputCls} /></label>
);
export const Textarea = ({ label, ...p }) => (
  <label className="block"><span className="mb-1 block text-sm font-medium">{label}</span><textarea rows={3} {...p} className={inputCls} /></label>
);
export const Select = ({ label, children, ...p }) => (
  <label className="block"><span className="mb-1 block text-sm font-medium">{label}</span><select {...p} className={inputCls}>{children}</select></label>
);

export const Badge = ({ tone = "gray", children }) => {
  const t = { gray: "bg-soft text-mute", green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300", red: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300" };
  return <span className={cx("rounded-full px-2 py-0.5 text-xs font-medium", t[tone])}>{children}</span>;
};

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-2xl font-semibold tracking-tight">{title}</h1>{subtitle && <p className="mt-1 text-mute">{subtitle}</p>}</div>
      {action}
    </div>
  );
}

export function Empty({ icon: Icon, title, text, children }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-14 text-center">
      {Icon && <div className="mb-3 rounded-full bg-soft p-3 text-mute"><Icon size={22} /></div>}
      <h3 className="font-medium">{title}</h3>
      {text && <p className="mt-1 max-w-md text-sm text-mute">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export const Loading = () => (
  <div className="grid place-items-center py-20 text-mute" role="status"><Loader2 className="animate-spin" /><span className="sr-only">Loading</span></div>
);

export const ErrorBox = ({ error, onRetry }) => (
  <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200" role="alert">
    {error} {onRetry && <button onClick={onRetry} className="ml-2 font-medium underline">Try again</button>}
  </div>
);

// Renders loading / error / content for a useApi result.
export const Async = ({ q, children }) => (q.loading && !q.data ? <Loading /> : q.error ? <ErrorBox error={q.error} onRetry={q.reload} /> : children(q.data));

export function Modal({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-line bg-surface p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded p-1 text-mute hover:bg-soft"><X size={18} /></button></div>
        {children}
      </div>
    </div>
  );
}

export const ProgressBar = ({ value }) => (
  <div className="h-2 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <div className="h-full rounded-full bg-signal transition-all" style={{ width: `${value}%` }} />
  </div>
);

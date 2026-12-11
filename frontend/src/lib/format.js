const d = (s) => new Date(s && s.length === 10 ? s + "T12:00:00" : s);
export const fmtDate = (s) => (s ? d(s).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "");
export const isOverdue = (s) => !!s && d(s.slice(0, 10)) < new Date(new Date().toDateString());
export function timeAgo(s) {
  const mins = Math.round((Date.now() - new Date(s.endsWith("Z") || s.includes("+") ? s : s + "Z")) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
}
export const toIsoNoon = (v) => (v ? `${v}T12:00:00Z` : null);

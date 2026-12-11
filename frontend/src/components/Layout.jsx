import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { BarChart3, BookOpen, Bell, Brain, CheckSquare, ChevronDown, GraduationCap, History, LayoutDashboard, Lightbulb, LogOut, Menu, MessageSquare, Moon, PanelLeft, Settings, Sparkles, Sun, Target, User } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../theme";
import { cx } from "./ui";

const NAV = [
  { group: "Workspace", items: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/goals", label: "Goals", icon: Target },
    { to: "/tasks", label: "Tasks", icon: CheckSquare },
    { to: "/analytics", label: "Analytics", icon: BarChart3 } ] },
  { group: "Assistant", items: [
    { to: "/chat", label: "AI Chat", icon: MessageSquare },
    { to: "/history", label: "History", icon: History },
    { to: "/recommendations", label: "Recommendations", icon: Lightbulb },
    { to: "/memory", label: "Memory", icon: Brain } ] },
  { group: "Learn", items: [
    { to: "/learning", label: "Learning Center", icon: BookOpen },
    { to: "/quizzes", label: "Quizzes", icon: GraduationCap } ] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, setMode } = useTheme();
  const loc = useLocation();
  const [collapsed, setCollapsed] = useState(localStorage.getItem("nav") === "1");
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    setOpen(false); setMenu(false);
    api.get("/notifications/unread-count").then((r) => setUnread(r.data.count)).catch(() => {});
  }, [loc.pathname]);
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && setMenu(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const toggleCollapse = () => { const v = !collapsed; setCollapsed(v); localStorage.setItem("nav", v ? "1" : "0"); };
  const toggleTheme = () => { const m = dark ? "light" : "dark"; setMode(m); api.put("/profile", { preferences: { theme: m } }).catch(() => {}); };
  const initials = user.full_name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const label = cx(collapsed && "lg:hidden");

  return (
    <div className="flex min-h-screen">
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={cx("fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-surface transition-all lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full", collapsed ? "lg:w-[72px]" : "lg:w-64")}>
        <Link to="/dashboard" className="flex h-14 items-center gap-2 px-5 font-semibold">
          <Sparkles size={20} className="shrink-0 text-signal" /><span className={label}>Sidekick</span>
        </Link>
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3" aria-label="Main">
          {NAV.map((g) => (
            <div key={g.group}>
              <p className={cx("mb-1 px-2 text-xs font-medium text-mute", label)}>{g.group}</p>
              {g.items.map(({ to, label: l, icon: Icon }) => (
                <NavLink key={to} to={to} title={l}
                  className={({ isActive }) => cx("flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors", isActive ? "bg-signal/10 font-medium text-signal" : "text-mute hover:bg-soft hover:text-fg")}>
                  <Icon size={18} className="shrink-0" /><span className={label}>{l}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-bg/90 px-4 backdrop-blur">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-2 hover:bg-soft lg:hidden"><Menu size={20} /></button>
          <button onClick={toggleCollapse} aria-label="Collapse sidebar" className="hidden rounded-lg p-2 text-mute hover:bg-soft lg:block"><PanelLeft size={20} /></button>
          <div className="flex-1" />
          <button onClick={toggleTheme} aria-label="Toggle theme" className="rounded-lg p-2 text-mute hover:bg-soft">{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
          <Link to="/notifications" aria-label={`Notifications, ${unread} unread`} className="relative rounded-lg p-2 text-mute hover:bg-soft">
            <Bell size={19} />
            {unread > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-signal px-1 text-[10px] font-semibold text-white">{unread > 9 ? "9+" : unread}</span>}
          </Link>
          <div className="relative" ref={ref}>
            <button onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu} className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-soft">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-signal text-xs font-semibold text-white">{initials}</span>
              <span className="hidden text-sm font-medium sm:block">{user.full_name.split(" ")[0]}</span><ChevronDown size={14} className="text-mute" />
            </button>
            {menu && (
              <div role="menu" className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-surface p-1.5 shadow-xl">
                <div className="border-b border-line px-3 py-2"><p className="truncate text-sm font-medium">{user.full_name}</p><p className="truncate text-xs text-mute">{user.email}</p></div>
                <Link role="menuitem" to="/profile" className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-soft"><User size={16} />Profile</Link>
                <Link role="menuitem" to="/settings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-soft"><Settings size={16} />Settings</Link>
                <button role="menuitem" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-soft"><LogOut size={16} />Sign out</button>
              </div>
            )}
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}

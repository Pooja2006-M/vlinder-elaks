import { Link } from "react-router-dom";
import { BarChart3, CheckSquare, Moon, Sparkles, Sun, Target } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../theme";
import { Btn, Card } from "../components/ui";

const FEATURES = [
  [Target, "Goals you can finish", "Write down what you're working toward and give it a target date."],
  [CheckSquare, "Tasks with priorities", "Break each goal into steps, set due dates, and tick them off."],
  [BarChart3, "Progress you can see", "Weekly activity and per-goal charts built from your own work."],
];

export default function Landing() {
  const { user } = useAuth();
  const { dark, setMode } = useTheme();
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between p-5">
        <span className="flex items-center gap-2 font-semibold"><Sparkles size={20} className="text-signal" />Sidekick</span>
        <nav className="flex items-center gap-2">
          <button onClick={() => setMode(dark ? "light" : "dark")} aria-label="Toggle theme" className="rounded-lg p-2 text-mute hover:bg-soft">{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
          {user ? <Link to="/dashboard"><Btn>Open dashboard</Btn></Link> : <>
            <Link to="/login"><Btn variant="ghost">Sign in</Btn></Link><Link to="/register"><Btn>Get started</Btn></Link></>}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5">
        <section className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Turn a big goal into this week's next step.</h1>
            <p className="mt-5 max-w-md text-lg text-mute">Sidekick helps students, job seekers and founders plan goals, track tasks and see real progress. An AI assistant that learns how you work is being added next.</p>
            <div className="mt-8 flex gap-3"><Link to={user ? "/dashboard" : "/register"}><Btn className="px-5 py-2.5">{user ? "Open dashboard" : "Create free account"}</Btn></Link></div>
          </div>
          <Card className="shadow-xl">
            <p className="mb-3 text-xs text-mute">Example plan</p>
            <h2 className="font-semibold">Become a junior data analyst</h2>
            {[["Foundations", "Learn SQL basics", 100], ["Practice", "Build a sales dashboard", 40], ["Apply", "Send 10 applications", 0]].map(([stage, task, pct]) => (
              <div key={stage} className="mt-4"><div className="flex justify-between text-sm"><span><span className="font-medium">{stage}</span> <span className="text-mute">· {task}</span></span><span className="text-mute">{pct}%</span></div>
                <div className="mt-1.5 h-2 rounded-full bg-soft"><div className="h-full rounded-full bg-signal" style={{ width: `${pct}%` }} /></div></div>))}
          </Card>
        </section>
        <section className="grid gap-4 pb-20 md:grid-cols-3">{FEATURES.map(([Icon, t, d]) => (
          <Card key={t}><Icon className="text-signal" size={22} /><h3 className="mt-3 font-medium">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></Card>))}</section>
      </main>
      <footer className="border-t border-line py-6 text-center text-sm text-mute">Sidekick</footer>
    </div>
  );
}

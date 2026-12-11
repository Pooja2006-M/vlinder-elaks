import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, CheckCircle2, ListTodo, Plus, Target, TrendingUp } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import useApi from "../lib/useApi";
import { fmtDate, isOverdue, timeAgo } from "../lib/format";
import { Async, Badge, Btn, Card, Empty, PageHeader } from "../components/ui";
import { GoalBars, WeeklyChart } from "../components/charts";

const Stat = ({ icon: Icon, label, value, hint }) => (
  <Card>
    <div className="flex items-center justify-between text-mute"><span className="text-sm">{label}</span><Icon size={18} /></div>
    <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
    {hint && <p className="mt-1 text-xs text-mute">{hint}</p>}
  </Card>
);

export default function Dashboard() {
  const { user } = useAuth();
  const q = useApi("/dashboard/summary");
  const h = new Date().getHours();
  const greet = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";

  return (
    <>
      <PageHeader title={`${greet}, ${user.full_name.split(" ")[0]}`} subtitle="Here's where your goals and tasks stand."
        action={<Link to="/goals?new=1"><Btn><Plus size={16} />New goal</Btn></Link>} />
      <Async q={q}>{(s) => {
        const t = s.totals;
        if (t.goals === 0 && t.tasks === 0)
          return <Empty icon={Target} title="Start with your first goal" text="Add a goal, then break it into tasks. Your stats, charts and deadlines will appear here.">
            <Link to="/goals?new=1"><Btn><Plus size={16} />Create a goal</Btn></Link></Empty>;
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat icon={Target} label="Total goals" value={t.goals} hint={`${t.active_goals} active`} />
              <Stat icon={CheckCircle2} label="Completed tasks" value={t.completed_tasks} />
              <Stat icon={ListTodo} label="Pending tasks" value={t.pending_tasks} />
              <Stat icon={TrendingUp} label="Overall progress" value={`${t.overall_progress}%`} hint={`${t.completed_tasks} of ${t.tasks} tasks`} />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card><h2 className="mb-3 font-medium">Weekly activity</h2><WeeklyChart data={s.weekly_activity} /></Card>
              <Card><h2 className="mb-3 font-medium">Goal progress</h2>
                {s.goal_progress.length ? <GoalBars data={s.goal_progress} /> : <p className="py-10 text-center text-sm text-mute">Add tasks to a goal to see its progress.</p>}</Card>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <Card>
                <h2 className="mb-3 font-medium">Recent activity</h2>
                <ul className="space-y-3">{s.recent_activities.map((a, i) => (
                  <li key={i} className="flex justify-between gap-3 text-sm"><span>{a.text}</span><span className="shrink-0 text-xs text-mute">{timeAgo(a.at)}</span></li>))}</ul>
              </Card>
              <Card>
                <h2 className="mb-3 font-medium">{s.recommendations.length ? "Recommended next steps" : "Next up from your tasks"}</h2>
                {s.recommendations.length ? (
                  <ul className="space-y-3">{s.recommendations.map((r) => <li key={r.id}><p className="text-sm font-medium">{r.title}</p><p className="text-xs text-mute">{r.body}</p></li>)}</ul>
                ) : s.next_tasks.length ? (
                  <ul className="space-y-3">{s.next_tasks.map((n) => <li key={n.id} className="flex items-center justify-between gap-2 text-sm"><span>{n.title}</span>
                    {n.priority === 1 && <Badge tone="red">High</Badge>}</li>)}</ul>
                ) : <p className="text-sm text-mute">Nothing pending. Nice.</p>}
                <Link to={s.recommendations.length ? "/recommendations" : "/tasks"} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-signal">
                  {s.recommendations.length ? "All recommendations" : "Open tasks"} <ArrowRight size={14} /></Link>
              </Card>
              <Card>
                <h2 className="mb-3 flex items-center gap-2 font-medium"><CalendarClock size={16} />Upcoming deadlines</h2>
                {s.upcoming_deadlines.length ? (
                  <ul className="space-y-3">{s.upcoming_deadlines.map((d) => (
                    <li key={d.type + d.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate"><span className="text-mute">{d.type === "goal" ? "Goal: " : ""}</span>{d.title}</span>
                      <Badge tone={isOverdue(d.due) ? "red" : "gray"}>{isOverdue(d.due) ? "Overdue · " : ""}{fmtDate(d.due)}</Badge></li>))}</ul>
                ) : <p className="text-sm text-mute">No deadlines set. Add due dates to tasks or goals.</p>}
              </Card>
            </div>
          </div>
        );
      }}</Async>
    </>
  );
}

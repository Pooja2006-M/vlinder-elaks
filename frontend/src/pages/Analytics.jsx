import { BarChart3 } from "lucide-react";
import useApi from "../lib/useApi";
import { Link } from "react-router-dom";
import { Async, Btn, Card, Empty, PageHeader, ProgressBar } from "../components/ui";
import { GoalBars, StatusPie, WeeklyChart } from "../components/charts";

export default function Analytics() {
  const q = useApi("/dashboard/summary");
  return (
    <>
      <PageHeader title="Progress analytics" subtitle="How your work is going, from your own data." />
      <Async q={q}>{(s) => s.totals.tasks === 0 ? (
        <Empty icon={BarChart3} title="No data to analyse yet" text="Complete a few tasks and your trends will show up here.">
          <Link to="/tasks?new=1"><Btn>Add a task</Btn></Link></Empty>
      ) : (
        <div className="space-y-6">
          <Card><div className="mb-2 flex justify-between"><h2 className="font-medium">Overall completion</h2><span className="font-semibold">{s.totals.overall_progress}%</span></div><ProgressBar value={s.totals.overall_progress} /></Card>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card><h2 className="mb-3 font-medium">Tasks completed, last 7 days</h2><WeeklyChart data={s.weekly_activity} /></Card>
            <Card><h2 className="mb-3 font-medium">Tasks by status</h2><StatusPie data={s.status_breakdown} />
              <p className="text-center text-xs text-mute">To do {s.status_breakdown.todo} · In progress {s.status_breakdown.in_progress} · Done {s.status_breakdown.done}</p></Card>
          </div>
          <Card><h2 className="mb-3 font-medium">Progress by goal</h2>
            {s.goal_progress.length ? <GoalBars data={s.goal_progress} /> : <p className="text-sm text-mute">Attach tasks to goals to see this chart.</p>}</Card>
        </div>
      )}</Async>
    </>
  );
}

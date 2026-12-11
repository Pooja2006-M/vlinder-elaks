import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckSquare, Circle, CircleCheck, Pencil, Plus, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api/client";
import useApi from "../lib/useApi";
import { fmtDate, isOverdue, toIsoNoon } from "../lib/format";
import { useToast } from "../components/toast";
import { Async, Badge, Btn, Card, cx, Empty, Input, Modal, PageHeader, Select, Textarea } from "../components/ui";

const blank = { title: "", description: "", stage: "", goal_id: "", priority: 2, due: "" };
const TABS = [["all", "All"], ["todo", "To do"], ["in_progress", "In progress"], ["done", "Done"]];
const PRI = { 1: ["red", "High"], 2: ["amber", "Medium"], 3: ["gray", "Low"] };

export default function Tasks() {
  const toast = useToast();
  const [sp, setSp] = useSearchParams();
  const goal = sp.get("goal") || "";
  const [status, setStatus] = useState("all");
  const goals = useApi("/goals");
  const q = useApi(`/tasks?${status !== "all" ? `status=${status}&` : ""}${goal ? `goal_id=${goal}` : ""}`);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const goalName = (id) => goals.data?.find((g) => g.id === id)?.title;

  useEffect(() => { if (sp.get("new")) { setForm({ ...blank, goal_id: goal }); const n = new URLSearchParams(sp); n.delete("new"); setSp(n, { replace: true }); } }, [sp, setSp, goal]);

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const body = { title: form.title, description: form.description, stage: form.stage, goal_id: form.goal_id ? Number(form.goal_id) : null,
      priority: Number(form.priority), due_at: toIsoNoon(form.due) };
    try {
      form.id ? await api.patch(`/tasks/${form.id}`, body) : await api.post("/tasks", body);
      toast.success(form.id ? "Task updated" : "Task added"); setForm(null); q.reload(); goals.reload();
    } catch (x) { toast.error(errorMessage(x)); } finally { setBusy(false); }
  };
  const toggle = async (t) => {
    try { await api.patch(`/tasks/${t.id}`, { status: t.status === "done" ? "todo" : "done" }); q.reload(); goals.reload(); }
    catch (x) { toast.error(errorMessage(x)); }
  };
  const remove = async (t) => {
    if (!window.confirm(`Delete “${t.title}”?`)) return;
    try { await api.delete(`/tasks/${t.id}`); toast.success("Task deleted"); q.reload(); goals.reload(); } catch (x) { toast.error(errorMessage(x)); }
  };
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <PageHeader title="Tasks" subtitle="The next steps toward your goals." action={<Btn onClick={() => setForm({ ...blank, goal_id: goal })}><Plus size={16} />New task</Btn>} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-lg bg-soft p-1" role="tablist">{TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={status === k} onClick={() => setStatus(k)}
            className={cx("rounded-md px-3 py-1.5 text-sm", status === k ? "bg-surface font-medium shadow-sm" : "text-mute")}>{l}</button>))}</div>
        <select aria-label="Filter by goal" value={goal} onChange={(e) => setSp(e.target.value ? { goal: e.target.value } : {})}
          className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"><option value="">All goals</option>
          {goals.data?.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select>
      </div>
      <Async q={q}>{(tasks) => tasks.length === 0 ? (
        <Empty icon={CheckSquare} title={status === "all" && !goal ? "No tasks yet" : "No tasks match this filter"}
          text="Tasks are small, concrete steps you can finish in one sitting.">
          <Btn onClick={() => setForm({ ...blank, goal_id: goal })}><Plus size={16} />Add a task</Btn></Empty>
      ) : (
        <Card className="divide-y divide-line !p-0">{tasks.map((t) => (
          <div key={t.id} className="flex items-center gap-3 p-4">
            <button onClick={() => toggle(t)} aria-label={t.status === "done" ? "Mark as not done" : "Mark as done"} className="text-mute hover:text-signal">
              {t.status === "done" ? <CircleCheck className="text-signal" /> : <Circle />}</button>
            <div className="min-w-0 flex-1">
              <p className={cx("font-medium", t.status === "done" && "text-mute line-through")}>{t.title}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mute">
                {goalName(t.goal_id) && <span>{goalName(t.goal_id)}</span>}{t.stage && <span>{t.stage}</span>}
                {t.due_at && t.status !== "done" && <Badge tone={isOverdue(t.due_at) ? "red" : "gray"}>{isOverdue(t.due_at) ? "Overdue · " : "Due "}{fmtDate(t.due_at.slice(0, 10))}</Badge>}
              </p>
            </div>
            <Badge tone={PRI[t.priority][0]}>{PRI[t.priority][1]}</Badge>
            <Btn variant="ghost" aria-label="Edit task" onClick={() => setForm({ ...t, goal_id: t.goal_id || "", due: t.due_at?.slice(0, 10) || "" })}><Pencil size={14} /></Btn>
            <Btn variant="danger" aria-label="Delete task" onClick={() => remove(t)}><Trash2 size={14} /></Btn>
          </div>))}</Card>
      )}</Async>
      <Modal open={!!form} title={form?.id ? "Edit task" : "New task"} onClose={() => setForm(null)}>
        {form && <form onSubmit={save} className="space-y-4">
          <Input label="Title" required maxLength={200} value={form.title} onChange={f("title")} />
          <Textarea label="Notes (optional)" value={form.description} onChange={f("description")} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Goal" value={form.goal_id} onChange={f("goal_id")}><option value="">No goal</option>
              {goals.data?.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</Select>
            <Input label="Stage (optional)" placeholder="e.g. Foundations" value={form.stage} onChange={f("stage")} />
            <Select label="Priority" value={form.priority} onChange={f("priority")}><option value={1}>High</option><option value={2}>Medium</option><option value={3}>Low</option></Select>
            <Input label="Due date" type="date" value={form.due} onChange={f("due")} />
          </div>
          <div className="flex justify-end gap-2"><Btn type="button" variant="ghost" onClick={() => setForm(null)}>Cancel</Btn><Btn busy={busy}>Save task</Btn></div>
        </form>}
      </Modal>
    </>
  );
}

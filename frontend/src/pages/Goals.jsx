import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Pencil, Plus, Target, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api/client";
import useApi from "../lib/useApi";
import { fmtDate } from "../lib/format";
import { useToast } from "../components/toast";
import { Async, Badge, Btn, Card, Empty, Input, Modal, PageHeader, ProgressBar, Select, Textarea } from "../components/ui";

const blank = { title: "", description: "", category: "general", target_date: "" };
const tone = { active: "green", completed: "gray", paused: "amber" };

export default function Goals() {
  const q = useApi("/goals");
  const toast = useToast();
  const [sp, setSp] = useSearchParams();
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (sp.get("new")) { setForm(blank); setSp({}, { replace: true }); } }, [sp, setSp]);

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const body = { title: form.title, description: form.description, category: form.category, target_date: form.target_date || null };
    try {
      form.id ? await api.patch(`/goals/${form.id}`, body) : await api.post("/goals", body);
      toast.success(form.id ? "Goal updated" : "Goal created"); setForm(null); q.reload();
    } catch (x) { toast.error(errorMessage(x)); } finally { setBusy(false); }
  };
  const setStatus = async (g, status) => {
    try { await api.patch(`/goals/${g.id}`, { status }); toast.success(status === "completed" ? "Goal completed" : "Goal reopened"); q.reload(); }
    catch (x) { toast.error(errorMessage(x)); }
  };
  const remove = async (g) => {
    if (!window.confirm(`Delete “${g.title}” and its ${g.total_tasks} task(s)?`)) return;
    try { await api.delete(`/goals/${g.id}`); toast.success("Goal deleted"); q.reload(); } catch (x) { toast.error(errorMessage(x)); }
  };
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <PageHeader title="Goals" subtitle="What you're working toward." action={<Btn onClick={() => setForm(blank)}><Plus size={16} />New goal</Btn>} />
      <Async q={q}>{(goals) => goals.length === 0 ? (
        <Empty icon={Target} title="No goals yet" text="A goal is the outcome you want, like “Get a data analyst job”. Add tasks to it to track progress.">
          <Btn onClick={() => setForm(blank)}><Plus size={16} />Create a goal</Btn></Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">{goals.map((g) => {
          const pct = g.total_tasks ? Math.round((100 * g.done_tasks) / g.total_tasks) : 0;
          return (
            <Card key={g.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-2"><h2 className="font-medium">{g.title}</h2><Badge tone={tone[g.status]}>{g.status}</Badge></div>
              {g.description && <p className="mt-1 line-clamp-2 text-sm text-mute">{g.description}</p>}
              <div className="mt-4"><div className="mb-1 flex justify-between text-xs text-mute"><span>{g.done_tasks} of {g.total_tasks} tasks</span><span>{pct}%</span></div><ProgressBar value={pct} /></div>
              <p className="mt-3 text-xs text-mute">{g.category}{g.target_date && ` · Target ${fmtDate(g.target_date)}`}</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                <Link to={`/tasks?goal=${g.id}`}><Btn variant="ghost">View tasks</Btn></Link>
                {g.status === "completed" ? <Btn variant="ghost" onClick={() => setStatus(g, "active")}>Reopen</Btn>
                  : <Btn variant="ghost" onClick={() => setStatus(g, "completed")}><CheckCircle2 size={14} />Complete</Btn>}
                <Btn variant="ghost" aria-label="Edit goal" onClick={() => setForm({ ...g, target_date: g.target_date || "" })}><Pencil size={14} /></Btn>
                <Btn variant="danger" aria-label="Delete goal" onClick={() => remove(g)}><Trash2 size={14} /></Btn>
              </div>
            </Card>);
        })}</div>
      )}</Async>
      <Modal open={!!form} title={form?.id ? "Edit goal" : "New goal"} onClose={() => setForm(null)}>
        {form && <form onSubmit={save} className="space-y-4">
          <Input label="Title" required maxLength={200} value={form.title} onChange={f("title")} />
          <Textarea label="Description (optional)" value={form.description} onChange={f("description")} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={form.category} onChange={f("category")}>
              {["general", "career", "study", "business", "health", "personal"].map((c) => <option key={c}>{c}</option>)}</Select>
            <Input label="Target date" type="date" value={form.target_date} onChange={f("target_date")} />
          </div>
          <div className="flex justify-end gap-2"><Btn type="button" variant="ghost" onClick={() => setForm(null)}>Cancel</Btn><Btn busy={busy}>Save goal</Btn></div>
        </form>}
      </Modal>
    </>
  );
}

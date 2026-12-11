import { useEffect, useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import api, { errorMessage } from "../api/client";
import useApi from "../lib/useApi";
import { useAuth } from "../auth/AuthContext";
import { useToast } from "../components/toast";
import { Async, Btn, Card, Input, PageHeader, Select, Textarea } from "../components/ui";

export const LEVELS = [["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"]];
export const STYLES = [["visual", "Visual (diagrams, videos)"], ["reading", "Reading and writing"], ["hands_on", "Hands-on practice"], ["auditory", "Listening and discussion"], ["mixed", "A mix"]];

function SkillRow({ s, onChanged }) {
  const toast = useToast();
  const [edit, setEdit] = useState(null);
  const run = async (fn) => { try { await fn(); onChanged(); } catch (x) { toast.error(errorMessage(x)); } };
  if (edit)
    return (
      <li className="flex items-center gap-2 rounded-lg bg-soft p-2">
        <input aria-label="Skill name" value={edit.name} maxLength={100} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="min-w-0 flex-1 rounded border border-line bg-surface px-2 py-1 text-sm" />
        <select aria-label="Skill level" value={edit.level} onChange={(e) => setEdit({ ...edit, level: Number(e.target.value) })} className="rounded border border-line bg-surface px-2 py-1 text-sm">{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select>
        <button aria-label="Save skill" onClick={() => run(async () => { await api.patch(`/skills/${s.id}`, edit); setEdit(null); })} className="text-signal"><Check size={18} /></button>
        <button aria-label="Cancel" onClick={() => setEdit(null)} className="text-mute"><X size={18} /></button>
      </li>
    );
  return (
    <li className="flex items-center justify-between rounded-lg bg-soft px-3 py-2 text-sm">
      <span>{s.name} <span className="text-mute">· level {s.level}/5</span></span>
      <span className="flex gap-3 text-mute">
        <button aria-label={`Edit ${s.name}`} onClick={() => setEdit({ name: s.name, level: s.level })} className="hover:text-fg"><Pencil size={15} /></button>
        <button aria-label={`Remove ${s.name}`} onClick={() => run(() => api.delete(`/skills/${s.id}`))} className="hover:text-red-600"><Trash2 size={15} /></button>
      </span>
    </li>
  );
}

export default function Profile() {
  const q = useApi("/profile");
  const skills = useApi("/skills");
  const { refresh } = useAuth();
  const toast = useToast();
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sk, setSk] = useState({ name: "", level: 1 });

  useEffect(() => {
    if (!q.data) return;
    const p = q.data.preferences;
    setF({ full_name: q.data.user.full_name, occupation: p.occupation, experience_level: p.experience_level, learning_style: p.learning_style, interests: p.interests });
  }, [q.data]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const { full_name, ...prefs } = f;
    try { await api.put("/profile", { full_name, preferences: prefs }); await refresh(); toast.success("Profile saved"); }
    catch (x) { toast.error(errorMessage(x)); } finally { setBusy(false); }
  };
  const addSkill = async (e) => {
    e.preventDefault();
    try { await api.post("/skills", { name: sk.name, level: Number(sk.level) }); setSk({ name: "", level: 1 }); skills.reload(); }
    catch (x) { toast.error(errorMessage(x)); }
  };

  return (
    <>
      <PageHeader title="Profile" subtitle="What Sidekick knows about you. You control every item here." />
      <Async q={q}>{(p) => f && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card><form onSubmit={save} className="space-y-4">
            <Input label="Full name" required minLength={2} value={f.full_name} onChange={set("full_name")} />
            <Input label="Email" value={p.user.email} disabled readOnly />
            <Select label="I am a" value={f.occupation} onChange={set("occupation")}>
              <option value="student">Student</option><option value="professional">Working professional</option><option value="job_seeker">Job seeker</option>
              <option value="entrepreneur">Entrepreneur</option><option value="general">Something else</option></Select>
            <Select label="Experience level in my main area" value={f.experience_level} onChange={set("experience_level")}>{LEVELS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
            <Select label="How I learn best" value={f.learning_style} onChange={set("learning_style")}>{STYLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
            <Textarea label="Interests" placeholder="e.g. data analysis, public speaking" maxLength={2000} value={f.interests} onChange={set("interests")} />
            <Btn busy={busy}>Save profile</Btn>
          </form></Card>
          <Card>
            <h2 className="mb-3 font-medium">Skills</h2>
            <Async q={skills}>{(list) => list.length ? <ul className="mb-4 space-y-2">{list.map((s) => <SkillRow key={s.id} s={s} onChanged={skills.reload} />)}</ul>
              : <p className="mb-4 text-sm text-mute">No skills added yet. Level 1 is new to it, 5 is expert.</p>}</Async>
            <form onSubmit={addSkill} className="flex items-end gap-2">
              <div className="flex-1"><Input label="Add a skill" required maxLength={100} value={sk.name} onChange={(e) => setSk({ ...sk, name: e.target.value })} /></div>
              <Select label="Level" value={sk.level} onChange={(e) => setSk({ ...sk, level: e.target.value })}>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</Select>
              <Btn aria-label="Add skill"><Plus size={16} /></Btn>
            </form>
          </Card>
        </div>)}</Async>
    </>
  );
}

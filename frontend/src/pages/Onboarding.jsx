import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Alert } from "../components/AuthShell";
import { Btn, Card, cx, Input, Select } from "../components/ui";
import { LEVELS, STYLES } from "./Profile";

const ROLES = [["student", "Student"], ["professional", "Working professional"], ["job_seeker", "Job seeker"], ["entrepreneur", "Entrepreneur"], ["general", "Something else"]];

export default function Onboarding() {
  const { user, refresh } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ occupation: "general", experience_level: "beginner", learning_style: "mixed", tone: "friendly", interests: "", goal: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const finish = async (skip) => {
    setBusy(true); setErr("");
    try {
      const prefs = skip ? { onboarding_done: true } : { occupation: f.occupation, experience_level: f.experience_level, explanation_level: f.experience_level, learning_style: f.learning_style, tone: f.tone, interests: f.interests, onboarding_done: true };
      await api.put("/profile", { preferences: prefs });
      if (!skip && f.goal.trim()) await api.post("/goals", { title: f.goal.trim() });
      await refresh(); nav("/dashboard", { replace: true });
    } catch (x) { setErr(errorMessage(x)); } finally { setBusy(false); }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center p-6">
      <div className="mb-6 flex items-center gap-2 font-semibold"><Sparkles size={20} className="text-signal" />Sidekick</div>
      <h1 className="text-2xl font-semibold tracking-tight">Welcome, {user.full_name.split(" ")[0]}. Let's tailor Sidekick to you.</h1>
      <p className="mt-1 text-mute">A few quick questions. You can change all of this later in Settings.</p>
      <Card className="mt-6 space-y-5">
        <Alert>{err}</Alert>
        <fieldset><legend className="mb-2 text-sm font-medium">What best describes you?</legend>
          <div className="flex flex-wrap gap-2">{ROLES.map(([k, l]) => (
            <button type="button" key={k} aria-pressed={f.occupation === k} onClick={() => setF({ ...f, occupation: k })}
              className={cx("rounded-full border px-3.5 py-1.5 text-sm", f.occupation === k ? "border-signal bg-signal/10 text-signal" : "border-line hover:bg-soft")}>{l}</button>))}</div></fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Your experience in your main area" value={f.experience_level} onChange={(e) => setF({ ...f, experience_level: e.target.value })}>
            {LEVELS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
          <Select label="How do you learn best?" value={f.learning_style} onChange={(e) => setF({ ...f, learning_style: e.target.value })}>
            {STYLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
          <Select label="Preferred tone" value={f.tone} onChange={(e) => setF({ ...f, tone: e.target.value })}><option value="friendly">Friendly</option><option value="formal">Formal</option><option value="concise">Concise</option></Select>
        </div>
        <Input label="Interests (optional)" value={f.interests} onChange={(e) => setF({ ...f, interests: e.target.value })} />
        <Input label="What's one goal you're working on? (optional)" placeholder="e.g. Land a junior data analyst role" value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value })} />
        <div className="flex items-center justify-between">
          <button type="button" disabled={busy} onClick={() => finish(true)} className="text-sm text-mute underline">Skip for now</button>
          <Btn busy={busy} onClick={() => finish(false)}>Finish setup</Btn></div>
      </Card>
    </main>
  );
}

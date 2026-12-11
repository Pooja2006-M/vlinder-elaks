import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import api, { errorMessage } from "../api/client";
import useApi from "../lib/useApi";
import { useTheme } from "../theme";
import { useToast } from "../components/toast";
import { Async, Btn, Card, cx, Input, PageHeader, Select } from "../components/ui";

export default function Settings() {
  const q = useApi("/preferences");
  const { mode, setMode } = useTheme();
  const toast = useToast();
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.data) { const { assistant_name, tone, explanation_level, timezone } = q.data; setF({ assistant_name, tone, explanation_level, timezone }); } }, [q.data]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.put("/preferences", { ...f, theme: mode }); toast.success("Settings saved"); }
    catch (x) { toast.error(errorMessage(x)); } finally { setBusy(false); }
  };
  const themes = [["light", "Light", Sun], ["dark", "Dark", Moon], ["system", "System", Monitor]];

  return (
    <>
      <PageHeader title="Settings" subtitle="Appearance and how the assistant should talk to you." />
      <Async q={q}>{() => f && (
        <form onSubmit={save} className="max-w-2xl space-y-6">
          <Card><h2 className="mb-3 font-medium">Appearance</h2>
            <div className="grid grid-cols-3 gap-3">{themes.map(([k, l, Icon]) => (
              <button type="button" key={k} onClick={() => setMode(k)} aria-pressed={mode === k}
                className={cx("flex flex-col items-center gap-2 rounded-lg border p-4 text-sm", mode === k ? "border-signal bg-signal/10 text-signal" : "border-line hover:bg-soft")}><Icon size={20} />{l}</button>))}</div></Card>
          <Card><h2 className="mb-3 font-medium">Assistant</h2><div className="grid gap-4 sm:grid-cols-2">
            <Input label="Assistant name" required maxLength={60} value={f.assistant_name} onChange={set("assistant_name")} />
            <Select label="Tone" value={f.tone} onChange={set("tone")}><option value="friendly">Friendly</option><option value="formal">Formal</option><option value="concise">Concise</option></Select>
            <Select label="Explain things at a" value={f.explanation_level} onChange={set("explanation_level")}><option value="beginner">Beginner level</option><option value="intermediate">Intermediate level</option><option value="advanced">Advanced level</option></Select>
            <Input label="Time zone" value={f.timezone} onChange={set("timezone")} /></div>
            <p className="mt-3 text-xs text-mute">These are saved now and used by the AI assistant once it is connected.</p></Card>
          <Btn busy={busy}>Save settings</Btn>
        </form>)}</Async>
    </>
  );
}

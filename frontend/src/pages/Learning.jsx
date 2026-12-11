import { useState } from "react";
import { BookOpen, ExternalLink, Plus, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api/client";
import useApi from "../lib/useApi";
import { useToast } from "../components/toast";
import { Async, Badge, Btn, Card, Empty, Input, Modal, PageHeader, Select } from "../components/ui";

const blank = { title: "", url: "", topic: "", level: "beginner", kind: "article" };

export default function Learning() {
  const q = useApi("/learning");
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post("/learning", form); toast.success("Resource saved"); setForm(null); q.reload(); }
    catch (x) { toast.error(errorMessage(x)); } finally { setBusy(false); }
  };
  const remove = async (r) => { try { await api.delete(`/learning/${r.id}`); q.reload(); } catch (x) { toast.error(errorMessage(x)); } };
  return (
    <>
      <PageHeader title="Learning Center" subtitle="Courses, articles and videos you want to work through." action={<Btn onClick={() => setForm(blank)}><Plus size={16} />Add resource</Btn>} />
      <Async q={q}>{(list) => list.length === 0 ? (
        <Empty icon={BookOpen} title="Your library is empty" text="Save links to anything you're learning from. The assistant will recommend resources here later."><Btn onClick={() => setForm(blank)}><Plus size={16} />Add a resource</Btn></Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">{list.map((r) => (
          <Card key={r.id}><div className="flex items-start justify-between gap-2"><h2 className="font-medium">{r.title}</h2><Badge>{r.kind}</Badge></div>
            <p className="mt-1 text-sm text-mute">{[r.topic, r.level].filter(Boolean).join(" · ")}</p>
            <div className="mt-4 flex gap-2">
              {r.url && <a href={r.url} target="_blank" rel="noreferrer noopener"><Btn variant="ghost" tabIndex={-1}><ExternalLink size={14} />Open</Btn></a>}
              {r.user_id && <Btn variant="danger" aria-label="Delete resource" onClick={() => remove(r)}><Trash2 size={14} /></Btn>}</div></Card>))}</div>)}</Async>
      <Modal open={!!form} title="Add resource" onClose={() => setForm(null)}>
        {form && <form onSubmit={save} className="space-y-4">
          <Input label="Title" required maxLength={200} value={form.title} onChange={f("title")} />
          <Input label="Link (optional)" type="url" placeholder="https://…" value={form.url} onChange={f("url")} />
          <div className="grid grid-cols-3 gap-3"><Input label="Topic" value={form.topic} onChange={f("topic")} />
            <Select label="Level" value={form.level} onChange={f("level")}><option>beginner</option><option>intermediate</option><option>advanced</option></Select>
            <Select label="Type" value={form.kind} onChange={f("kind")}><option>article</option><option>video</option><option>course</option><option>book</option></Select></div>
          <div className="flex justify-end gap-2"><Btn type="button" variant="ghost" onClick={() => setForm(null)}>Cancel</Btn><Btn busy={busy}>Save</Btn></div>
        </form>}
      </Modal>
    </>
  );
}

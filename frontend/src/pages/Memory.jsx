import { useState } from "react";
import { Brain, Plus, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api/client";
import useApi from "../lib/useApi";
import { useToast } from "../components/toast";
import { Async, Badge, Btn, Card, Empty, Input, PageHeader } from "../components/ui";

export default function Memory() {
  const q = useApi("/memory");
  const toast = useToast();
  const [text, setText] = useState("");
  const act = async (fn, msg) => { try { await fn(); if (msg) toast.success(msg); q.reload(); } catch (x) { toast.error(errorMessage(x)); } };
  const add = (e) => { e.preventDefault(); act(async () => { await api.post("/memory", { content: text }); setText(""); }, "Memory added"); };
  return (
    <>
      <PageHeader title="Memory" subtitle="Facts Sidekick may use to personalise its help. Only approved items are ever used." />
      <Card className="mb-6"><form onSubmit={add} className="flex items-end gap-2">
        <div className="flex-1"><Input label="Add something to remember" required maxLength={2000} placeholder="e.g. I study best in the evening" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <Btn><Plus size={16} />Add</Btn></form></Card>
      <Async q={q}>{(list) => list.length === 0 ? <Empty icon={Brain} title="Nothing remembered yet" text="Add facts above. Later, the assistant will suggest memories for you to approve or reject." /> : (
        <Card className="divide-y divide-line !p-0">{list.map((m) => (
          <div key={m.id} className="flex items-center gap-3 p-4">
            <div className="min-w-0 flex-1"><p>{m.content}</p><div className="mt-1 flex gap-2"><Badge>{m.category}</Badge><Badge tone={m.approved ? "green" : "amber"}>{m.approved ? "Approved" : "Not approved"}</Badge></div></div>
            <Btn variant="ghost" onClick={() => act(() => api.patch(`/memory/${m.id}`, { approved: !m.approved }))}>{m.approved ? "Revoke" : "Approve"}</Btn>
            <Btn variant="danger" aria-label="Delete memory" onClick={() => act(() => api.delete(`/memory/${m.id}`), "Memory deleted")}><Trash2 size={14} /></Btn>
          </div>))}</Card>)}</Async>
    </>
  );
}

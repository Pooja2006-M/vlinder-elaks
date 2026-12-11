import { Lightbulb } from "lucide-react";
import api, { errorMessage } from "../api/client";
import useApi from "../lib/useApi";
import { useToast } from "../components/toast";
import { Async, Badge, Btn, Card, Empty, PageHeader } from "../components/ui";

export default function Recommendations() {
  const q = useApi("/recommendations");
  const toast = useToast();
  const set = async (r, status) => { try { await api.patch(`/recommendations/${r.id}`, { status }); q.reload(); } catch (x) { toast.error(errorMessage(x)); } };
  return (
    <>
      <PageHeader title="Recommendations" subtitle="Suggested next steps based on your goals and progress." />
      <Async q={q}>{(list) => list.length === 0 ? <Empty icon={Lightbulb} title="No recommendations yet" text="The assistant will generate these from your goals, tasks and feedback in a later phase." /> : (
        <div className="space-y-3">{list.map((r) => (
          <Card key={r.id}><div className="flex items-start justify-between gap-3"><div><h2 className="font-medium">{r.title}</h2><p className="mt-1 text-sm text-mute">{r.body}</p></div>
            <Badge tone={r.status === "accepted" ? "green" : r.status === "dismissed" ? "gray" : "amber"}>{r.status}</Badge></div>
            {r.status === "new" && <div className="mt-3 flex gap-2"><Btn onClick={() => set(r, "accepted")}>Accept</Btn><Btn variant="ghost" onClick={() => set(r, "dismissed")}>Dismiss</Btn></div>}
          </Card>))}</div>)}</Async>
    </>
  );
}

import { useSearchParams } from "react-router-dom";
import { MessageSquare, Send } from "lucide-react";
import useApi from "../lib/useApi";
import { Async, cx, Empty, PageHeader } from "../components/ui";

export default function Chat() {
  const [sp] = useSearchParams();
  const id = sp.get("c");
  const q = useApi(id ? `/conversations/${id}/messages` : "/conversations");
  return (
    <>
      <PageHeader title="AI Chat" subtitle={id ? "Viewing a saved conversation." : "Your assistant lives here."} />
      <div className="flex h-[calc(100vh-15rem)] min-h-[360px] flex-col rounded-xl border border-line bg-surface">
        <div className="flex-1 overflow-y-auto p-5">
          <Async q={q}>{(data) => id && data.length ? (
            <div className="space-y-3">{data.map((m) => (
              <div key={m.id} className={cx("max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm", m.role === "user" ? "ml-auto bg-signal text-white" : "bg-soft")}>{m.content}</div>))}</div>
          ) : <Empty icon={MessageSquare} title="The assistant isn't connected yet" text="Chat arrives in the AI phase of the build, with your OpenAI key and your saved preferences and approved memories. Your settings are already stored and ready." />}</Async>
        </div>
        <div className="flex items-center gap-2 border-t border-line p-3">
          <input disabled aria-label="Message" placeholder="Chat is switched on in the AI phase" className="flex-1 rounded-lg border border-line bg-soft px-3 py-2 text-sm opacity-60" />
          <button disabled aria-label="Send" className="rounded-lg bg-signal p-2.5 text-white opacity-40"><Send size={16} /></button>
        </div>
      </div>
    </>
  );
}

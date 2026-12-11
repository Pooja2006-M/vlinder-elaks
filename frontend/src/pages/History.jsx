import { Link } from "react-router-dom";
import { History as HistoryIcon, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api/client";
import useApi from "../lib/useApi";
import { timeAgo } from "../lib/format";
import { useToast } from "../components/toast";
import { Async, Btn, Card, Empty, PageHeader } from "../components/ui";

export default function History() {
  const q = useApi("/conversations");
  const toast = useToast();
  const remove = async (c) => {
    if (!window.confirm(`Delete “${c.title}” and its ${c.message_count} message(s)?`)) return;
    try { await api.delete(`/conversations/${c.id}`); toast.success("Conversation deleted"); q.reload(); } catch (x) { toast.error(errorMessage(x)); }
  };
  return (
    <>
      <PageHeader title="Conversation history" subtitle="Your past chats with the assistant." />
      <Async q={q}>{(list) => list.length === 0 ? <Empty icon={HistoryIcon} title="No conversations yet" text="Chats are saved here once the AI assistant is connected." /> : (
        <Card className="divide-y divide-line !p-0">{list.map((c) => (
          <div key={c.id} className="flex items-center gap-3 p-4">
            <Link to={`/chat?c=${c.id}`} className="min-w-0 flex-1 hover:text-signal"><p className="font-medium">{c.title}</p>
              <p className="truncate text-sm text-mute">{c.last_message || "No messages"}</p><p className="mt-1 text-xs text-mute">{c.message_count} messages · {timeAgo(c.created_at)}</p></Link>
            <Btn variant="danger" aria-label="Delete conversation" onClick={() => remove(c)}><Trash2 size={14} /></Btn>
          </div>))}</Card>)}</Async>
    </>
  );
}

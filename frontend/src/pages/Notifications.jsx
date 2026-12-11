import { Bell, Check, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api/client";
import useApi from "../lib/useApi";
import { timeAgo } from "../lib/format";
import { useToast } from "../components/toast";
import { Async, Btn, Card, cx, Empty, PageHeader } from "../components/ui";

export default function Notifications() {
  const q = useApi("/notifications");
  const toast = useToast();
  const act = async (fn) => { try { await fn(); q.reload(); } catch (x) { toast.error(errorMessage(x)); } };
  return (
    <>
      <PageHeader title="Notifications" subtitle="Updates about your goals and account."
        action={q.data?.some((n) => !n.is_read) && <Btn variant="ghost" onClick={() => act(() => api.post("/notifications/read-all"))}><Check size={16} />Mark all as read</Btn>} />
      <Async q={q}>{(list) => list.length === 0 ? <Empty icon={Bell} title="You're all caught up" text="New notifications will appear here." /> : (
        <Card className="divide-y divide-line !p-0">{list.map((n) => (
          <div key={n.id} className="flex items-start gap-3 p-4">
            <span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.is_read ? "bg-transparent" : "bg-signal")} />
            <div className="min-w-0 flex-1"><p className="font-medium">{n.title}</p>{n.body && <p className="text-sm text-mute">{n.body}</p>}<p className="mt-1 text-xs text-mute">{timeAgo(n.created_at)}</p></div>
            {!n.is_read && <Btn variant="ghost" aria-label="Mark as read" onClick={() => act(() => api.post(`/notifications/${n.id}/read`))}><Check size={14} /></Btn>}
            <Btn variant="danger" aria-label="Delete notification" onClick={() => act(() => api.delete(`/notifications/${n.id}`))}><Trash2 size={14} /></Btn>
          </div>))}</Card>)}</Async>
    </>
  );
}

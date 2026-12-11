import { createContext, useContext, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

const Ctx = createContext(null);
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const push = (kind, text) => {
    const id = Math.random();
    setList((l) => [...l, { id, kind, text }]);
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 3500);
  };
  const value = { success: (t) => push("ok", t), error: (t) => push("err", t) };
  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] space-y-2" role="status" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-sm shadow-lg">
            {t.kind === "ok" ? <CheckCircle2 size={16} className="text-signal" /> : <XCircle size={16} className="text-red-500" />}
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

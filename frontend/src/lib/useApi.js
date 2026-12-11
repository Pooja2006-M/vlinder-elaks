import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api/client";

export default function useApi(url) {
  const [s, set] = useState({ data: null, loading: true, error: "" });
  const load = useCallback(() => {
    set((p) => ({ ...p, loading: true, error: "" }));
    api.get(url)
      .then((r) => set({ data: r.data, loading: false, error: "" }))
      .catch((e) => set({ data: null, loading: false, error: errorMessage(e) }));
  }, [url]);
  useEffect(() => { load(); }, [load]);
  return { ...s, reload: load };
}

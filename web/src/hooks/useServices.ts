import { useEffect, useState } from "react";
import { fetchServices } from "@/lib/api";
import type { ServicesResponse } from "@shared/types";

export function useServices(refreshSeconds = 30) {
  const [data, setData] = useState<ServicesResponse | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    let timer: number | undefined;

    const tick = async () => {
      try {
        const next = await fetchServices();
        if (!alive) return;
        setData(next);
        setError(null);
      } catch (e) {
        if (!alive) return;
        setError(e as Error);
      } finally {
        if (alive) setLoading(false);
        if (alive && refreshSeconds > 0) {
          timer = window.setTimeout(tick, refreshSeconds * 1000);
        }
      }
    };

    tick();
    return () => {
      alive = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [refreshSeconds]);

  return { data, error, loading };
}

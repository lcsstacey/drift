import { useEffect, useState } from "react";

export type Phase = "morning" | "afternoon" | "evening";

export function phaseFromHour(h: number): Phase {
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

// Audit fix #1: phase must update over time. The web prototype computed it
// once at mount and never recomputed — opening the app at 5am and staying
// past 6am left "morning" frozen forever. Tick once per minute.
export function useCurrentPhase(): Phase {
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return phaseFromHour(now.getHours());
}

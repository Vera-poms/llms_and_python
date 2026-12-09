import { useCallback, useEffect, useState } from "react";

import { api } from "../api/client";

export interface Goal {
  key: string;
  label: string;
  progress: number;
  target: number;
}

export interface Stats {
  xp: number;
  level: number;
  level_name: string;
  xp_into_level: number;
  xp_for_next_level: number;
  streak: number;
  longest_streak: number;
  week: boolean[];
  today_index: number;
  practiced_today: boolean;
  goals: Goal[];
}

// Streak, XP, level and goals for the signed-in student. Refetches whenever a lab reports progress.
export function useStats(): Stats | null {
  const [stats, setStats] = useState<Stats | null>(null);
  const load = useCallback(() => {
    api
      .get<Stats>("/labs/stats")
      .then((r) => setStats(r.data))
      .catch(() => {
        // stats are decoration; the page works without them
      });
  }, []);
  useEffect(() => {
    load();
    window.addEventListener("lab-progress", load);
    return () => window.removeEventListener("lab-progress", load);
  }, [load]);
  return stats;
}

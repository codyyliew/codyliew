"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { fetchCurrentUser } from "@/lib/authApi";
import { fetchTimeline, type TimelineResult, type TimelineYear } from "@/lib/timelineApi";

export type TimelineState = TimelineYear[] | "loading" | "forbidden" | "error";

type TimelineView = { isAdmin: boolean; result: TimelineResult };

async function fetchTimelineView(): Promise<TimelineView> {
  const [user, result] = await Promise.all([fetchCurrentUser().catch(() => null), fetchTimeline()]);
  return { isAdmin: user?.roles.timeline === "admin", result };
}

export function useTimeline() {
  const router = useRouter();
  const [state, setState] = useState<TimelineState>("loading");
  const [isAdmin, setIsAdmin] = useState(false);

  const applyView = useCallback(
    ({ isAdmin: nextIsAdmin, result }: TimelineView) => {
      setIsAdmin(nextIsAdmin);
      if (result === "signed-out") {
        router.replace("/login?next=%2Ftimeline");
      } else {
        setState(result);
      }
    },
    [router],
  );

  const reload = useCallback(
    () => fetchTimelineView().then(applyView).catch(() => setState("error")),
    [applyView],
  );

  useEffect(() => {
    fetchTimelineView().then(applyView).catch(() => setState("error"));
  }, [applyView]);

  return { state, isAdmin, reload };
}

"use client";

import { useEffect, useRef } from "react";
import { seeNotifications } from "@/app/admin/actions";

/** Opening the list clears the number on the bell. */
export function MarkSeen({ lastId }: { lastId: number }) {
  const done = useRef(0);
  useEffect(() => {
    if (done.current >= lastId) return;
    done.current = lastId;
    void seeNotifications(lastId);
  }, [lastId]);
  return null;
}

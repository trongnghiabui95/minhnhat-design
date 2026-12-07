"use client";

import { useEffect } from "react";

/** Gửi 1 lượt xem khi mở trang (máy chủ chống đếm trùng 24 giờ bằng cookie). */
export function ViewTracker({ projectId }: { projectId: string }) {
  useEffect(() => {
    const t = setTimeout(() => {
      fetch("/api/du-an/luot-xem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: projectId }),
        keepalive: true,
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [projectId]);
  return null;
}

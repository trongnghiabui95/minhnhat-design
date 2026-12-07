"use client";

import { useCallback } from "react";
import { useLocalStore } from "@/lib/client/local-store";
import { changeLikeAction, changeSaveAction } from "@/app/actions/engagement";
import { track } from "@/lib/analytics";

export interface IdeaItem {
  type: "project" | "image";
  id: string; // id dự án hoặc id ảnh
  projectId: string;
  slug: string;
  title: string;
  storagePath: string | null;
  alt?: string;
  savedAt: number;
}

const IDEABOOK_KEY = "minhat-ideabook";
const LIKES_KEY = "minhat-likes";
const EMPTY_IDEAS: IdeaItem[] = [];
const EMPTY_LIKES: string[] = [];
const EMPTY_COUNTS: Record<string, number> = {};

/** Bộ sưu tập ý tưởng: lưu dự án và từng ảnh trên trình duyệt. */
export function useIdeabook() {
  const [items, setItems] = useLocalStore<IdeaItem[]>(IDEABOOK_KEY, EMPTY_IDEAS);
  const has = useCallback((type: IdeaItem["type"], id: string) => items.some((i) => i.type === type && i.id === id), [items]);

  const toggle = useCallback(
    (item: Omit<IdeaItem, "savedAt">) => {
      const exists = items.some((i) => i.type === item.type && i.id === item.id);
      setItems((prev) =>
        exists ? prev.filter((i) => !(i.type === item.type && i.id === item.id)) : [{ ...item, savedAt: Date.now() }, ...prev].slice(0, 200),
      );
      if (item.type === "project" && item.projectId) changeSaveAction(item.projectId, exists ? -1 : 1);
      if (!exists) track("save_idea", { item_type: item.type, project_slug: item.slug });
      return !exists;
    },
    [items, setItems],
  );

  const remove = useCallback(
    (type: IdeaItem["type"], id: string) => {
      const it = items.find((i) => i.type === type && i.id === id);
      setItems((prev) => prev.filter((i) => !(i.type === type && i.id === id)));
      if (it?.type === "project") changeSaveAction(it.projectId, -1);
    },
    [items, setItems],
  );

  const clear = useCallback(() => setItems(() => []), [setItems]);
  return { items, has, toggle, remove, clear };
}

/** Lượt thích: nhớ dự án đã thích để không thích 2 lần. */
export function useLike(projectId: string, initialCount: number) {
  const [liked, setLiked] = useLocalStore<string[]>(LIKES_KEY, EMPTY_LIKES);
  const isLiked = liked.includes(projectId);
  const [counts, setCounts] = useLocalStore<Record<string, number>>("minhat-like-counts", EMPTY_COUNTS);
  const count = counts[projectId] ?? initialCount;

  const toggle = useCallback(async () => {
    const delta = isLiked ? -1 : 1;
    setLiked((p) => (isLiked ? p.filter((x) => x !== projectId) : [...p, projectId]));
    setCounts((c) => ({ ...c, [projectId]: Math.max(0, (c[projectId] ?? initialCount) + delta) }));
    const server = await changeLikeAction(projectId, delta as 1 | -1);
    if (server != null) setCounts((c) => ({ ...c, [projectId]: server }));
  }, [isLiked, projectId, initialCount, setLiked, setCounts]);

  return { liked: isLiked, count, toggle };
}

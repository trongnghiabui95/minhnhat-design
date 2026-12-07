"use server";

import { searchProjectImages, searchProjects } from "@/lib/data/projects";
import { PAGE_SIZE, parseProjectFilters } from "@/lib/project-filters";

/** Cuộn vô hạn: tải thêm 12 dự án / 12 ảnh theo bộ lọc trên URL. */
export async function loadMoreProjectsAction(query: string, offset: number) {
  const f = parseProjectFilters(new URLSearchParams(query));
  return searchProjects(f, Math.max(0, Math.floor(offset)), PAGE_SIZE);
}

export async function loadMoreImagesAction(query: string, offset: number) {
  const f = parseProjectFilters(new URLSearchParams(query));
  return searchProjectImages(f, Math.max(0, Math.floor(offset)), PAGE_SIZE);
}

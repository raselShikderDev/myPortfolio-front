"use server";

import { IProject } from "@/interfaces/projects.interfaces";
import { buildApiUrl } from "@/lib/apiConfig";

export async function getProjects(): Promise<IProject[]> {
  const url = buildApiUrl("/projects/all");

  const res = await fetch(url, {
    next: { tags: ["projects"] },
    cache: "no-store",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: "Network error" }));
    throw new Error(errorData.message || "Failed to fetch projects");
  }

  const data = await res.json();
  return data.data || [];
}
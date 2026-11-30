"use server";

import { IBlog } from "@/interfaces/blogs.interfaces";
import { buildApiUrl } from "@/lib/apiConfig";
import { fetchWithAuth } from "@/lib/fetchWithAuth";

export async function getAllBlogs({
  page = 1,
  limit = 10,
  search,
}: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<{
  blogs: IBlog[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}> {
  const url = new URL(buildApiUrl("/blogs/all"));
  url.searchParams.set("page", page.toString());
  url.searchParams.set("limit", limit.toString());
  if (search) {
    url.searchParams.set("search", search);
  }

  const res = await fetchWithAuth(url.toString());

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: "Network error" }));
    throw new Error(errorData.message || "Failed to fetch blogs");
  }

  const data = await res.json();
  return data;
}
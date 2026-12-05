"use client";

import { IBlog } from "@/interfaces/blogs.interfaces";
import { usePagination } from "@/hooks/use-pagination";
import { Pagination } from "@/components/pagination/Pagination";
import BlogCard from "@/components/modules/blogs/blogCard";
import { useState, useMemo, useEffect } from "react";
import { BASE_URL } from "@/lib/apiConfig";
import { fallbackBlogs } from "@/assets/fallbackData";

interface BlogsClientProps {
  initialData?: IBlog[];
  initialPage?: number;
  defaultLimit?: number;
}

export default function BlogsClient({ initialData = [], initialPage = 1, defaultLimit = 10 }: BlogsClientProps) {
  const [blogsData, setBlogsData] = useState<IBlog[]>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const blogsPagination = usePagination({
    totalItems: blogsData.length,
    defaultLimit,
    defaultPage: initialPage,
  });

  // Auto-refresh timer effect
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBlogs(blogsPagination.page, blogsPagination.limit, blogsPagination.searchQuery);
    }, 60000); // 1 minute = 60000ms

    return () => clearTimeout(timer);
  }, [blogsData]); // Clear timer when data changes

  const fetchBlogs = async (page: number, limit: number, search?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const url = new URL(`${BASE_URL}/blogs/all`);
      url.searchParams.set("page", page.toString());
      url.searchParams.set("limit", limit.toString());
      if (search) url.searchParams.set("search", search);

      const response = await fetch(url.toString(), {
        next: { tags: ["blogs"] },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch blogs: ${response.status}`);
      }

      const result = await response.json();
      setBlogsData(result.data || []);
    } catch (err) {
      console.error("Error fetching blogs:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch blogs");
      setBlogsData(fallbackBlogs);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    blogsPagination.setPage(page);
    fetchBlogs(blogsPagination.page, blogsPagination.limit);
  };

  const handleSearchChange = (search: string) => {
    blogsPagination.setSearch(search);
    fetchBlogs(blogsPagination.page, blogsPagination.limit, search);
  };

  const blogsCurrentPage = blogsData.slice(
    (blogsPagination.page - 1) * blogsPagination.limit,
    (blogsPagination.page - 1) * blogsPagination.limit + blogsPagination.limit
  );

  if (error) {
    return (
      <div className="py-12 px-4 max-w-7xl mx-auto text-center">
        <h2 className="text-4xl font-bold mb-4">Blogs</h2>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-600 text-lg mb-4">Error loading blogs. Please try again later.</p>
          <button
            onClick={() => fetchBlogs(blogsPagination.page, blogsPagination.limit)}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (isLoading && blogsData.length === 0) {
    return (
      <div className="py-12 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 bg-gray-200 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <h2 className="text-center text-3xl sm:text-4xl lg:text-5xl font-bold mb-8">
        All Blogs
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
        {blogsCurrentPage.length > 0 ? (
          blogsCurrentPage.map((post: IBlog) => <BlogCard key={post.id} post={post} />)
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-lg sm:text-xl text-gray-600">No blogs currently available.</p>
          </div>
        )}
      </div>
      {blogsData.length > 0 && (
        <div className="mt-8">
          <Pagination
            total={blogsData.length}
            page={blogsPagination.page}
            onPageChange={handlePageChange}
            limit={blogsPagination.limit}
            onSearchChange={handleSearchChange}
          />
        </div>
      )}
    </div>
  );
}
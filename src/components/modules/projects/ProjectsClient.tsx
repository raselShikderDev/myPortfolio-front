"use client";

import { IProject } from "@/interfaces/projects.interfaces";
import { usePagination } from "@/hooks/use-pagination";
import { Pagination } from "@/components/pagination/Pagination";
import ProjectCard from "@/components/modules/projects/projectCard";
import { useState, useMemo, useEffect } from "react";
import { BASE_URL } from "@/lib/apiConfig";
import { fallbackProjects } from "@/assets/fallbackData";

interface ProjectsClientProps {
  initialData?: IProject[];
  initialPage?: number;
  defaultLimit?: number;
}

export default function ProjectsClient({ initialData = [], initialPage = 1, defaultLimit = 10 }: ProjectsClientProps) {
  const [projectsData, setProjectsData] = useState<IProject[]>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const projectsPagination = usePagination({
    totalItems: projectsData.length,
    defaultLimit,
    defaultPage: initialPage,
  });

  const fetchProjects = async (page: number, limit: number, search?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const url = new URL(`${BASE_URL}/projects/all`);
      url.searchParams.set("page", page.toString());
      url.searchParams.set("limit", limit.toString());
      if (search) url.searchParams.set("search", search);

      const response = await fetch(url.toString(), {
        next: { tags: ["projects"] },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.status}`);
      }

      const result = await response.json();
      setProjectsData(result.data || []);
    } catch (err) {
      console.error("Error fetching projects:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch projects");
      setProjectsData(fallbackProjects);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    projectsPagination.setPage(page);
    fetchProjects(projectsPagination.page, projectsPagination.limit);
  };

  const handleSearchChange = (search: string) => {
    projectsPagination.setSearch(search);
    fetchProjects(projectsPagination.page, projectsPagination.limit, search);
  };

  // Auto-refresh effect - fetch data every 60 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      fetchProjects(projectsPagination.page, projectsPagination.limit, projectsPagination.searchQuery);
    }, 60000); // 60 seconds

    // Clear timer on component unmount or when data changes
    return () => {
      clearInterval(timer);
    };
  }, [projectsPagination.page, projectsPagination.limit, projectsPagination.searchQuery]);

  const projectsCurrentPage = projectsData.slice(
    (projectsPagination.page - 1) * projectsPagination.limit,
    (projectsPagination.page - 1) * projectsPagination.limit + projectsPagination.limit
  );

  if (error) {
    return (
      <div className="py-12 px-4 max-w-7xl mx-auto text-center">
        <h2 className="text-4xl font-bold mb-4">Projects</h2>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-600 text-lg mb-4">Error loading projects. Please try again later.</p>
          <button
            onClick={() => fetchProjects(projectsPagination.page, projectsPagination.limit)}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (isLoading && projectsData.length === 0) {
    return (
      <div className="py-12 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 bg-gray-200 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-[12%] py-10 md:mt-0 scroll-mt-20 mx-auto">
      <h2 className="text-2xl md:text-5xl font-ovo ovo text-center font-bold mb-8">
        My works
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-6 my-16 mt-10">
        {projectsCurrentPage.length > 0 ? (
          projectsCurrentPage.map((project, index) => (
            <div key={index} className="flex">
              <ProjectCard {...project} />
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-lg sm:text-xl text-gray-600">No projects currently available</p>
          </div>
        )}
      </div>
      {projectsData.length > 0 && (
        <div className="mt-8">
          <Pagination
            total={projectsData.length}
            page={projectsPagination.page}
            onPageChange={handlePageChange}
            limit={projectsPagination.limit}
            onSearchChange={handleSearchChange}
          />
        </div>
      )}
    </div>
  );
}
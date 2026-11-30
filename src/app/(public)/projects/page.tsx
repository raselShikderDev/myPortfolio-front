import {
  MotionH2,
  MotionP,
} from "@/components/modules/animations/motionElements";
import ProjectCard from "@/components/modules/projects/projectCard";
import { ExperienceCard } from "@/components/modules/projects/workExperiencecard";
import { IProject } from "@/interfaces/projects.interfaces";
import { IWorkExperince } from "@/interfaces/workExperience";
import { Metadata } from "next";
import { fallbackProjects, fallbackExperiences } from "@/assets/fallbackData";

import { BASE_URL } from "@/lib/apiConfig";
import { usePagination } from "@/hooks/use-pagination";
import { Pagination } from "@/components/pagination/Pagination";
import { use } from "react";

export const metadata: Metadata = {
  title: "Projects | Rasel Shikder",
  description:
    "Showcasing my best projects built with React, Next.js, and Node.js.",
  keywords: [
    "Projects",
    "Rasel Shikder",
    "Full-stack developer",
    "Portfolio",
    "Next.js",
    "TypeScript",
    "React",
    "Node.js",
    "MongoDB",
    "PostgresSQL",
    "Prisma",
    "MERN Stack",
    "Mongoose",
  ],
};

const ProjectsPage = async () => {
  let projectsData: IProject[] = [];
  let experiencesData: IWorkExperince[] = [];

  try {
    const [projectsRes, experiencesRes] = await Promise.all([
      fetch(`${BASE_URL}/projects/all?page=1&limit=10`, {
        next: { tags: ["projects"] },
      }),
      fetch(`${BASE_URL}/work-experience/all?page=1&limit=10`, {
        next: { tags: ["workExp"] },
      }),
    ]);

    if (projectsRes.ok) {
      const projectsJson = await projectsRes.json();
      projectsData = projectsJson?.data || [];
    }

    if (experiencesRes.ok) {
      const experiencesJson = await experiencesRes.json();
      experiencesData = experiencesJson?.data || [];
    }
  } catch (error) {
    console.error("Error fetching data:", error);
    // Use fallback data on API failure
    projectsData = fallbackProjects;
    experiencesData = fallbackExperiences;
  }

  // Use pagination hook
  const projectsPagination = usePagination({
    totalItems: projectsData.length,
    defaultLimit: 10,
    defaultPage: 1,
  });

  const experiencesPagination = usePagination({
    totalItems: experiencesData.length,
    defaultLimit: 10,
    defaultPage: 1,
  });

  // Calculate current page items
  const projectsCurrentPage = useMemo(() => {
    const startIndex = (projectsPagination.page - 1) * projectsPagination.limit;
    const endIndex = startIndex + projectsPagination.limit;
    return projectsData.slice(startIndex, endIndex);
  }, [projectsData, projectsPagination]);

  const experiencesCurrentPage = useMemo(() => {
    const startIndex = (experiencesPagination.page - 1) * experiencesPagination.limit;
    const endIndex = startIndex + experiencesPagination.limit;
    return experiencesData.slice(startIndex, endIndex);
  }, [experiencesData, experiencesPagination]);

  return (
    <div className="w-full px-[12%] py-10 md:mt-0 scroll-mt-20 mx-auto">
      <MotionH2
        initial={{ opacity: 0, y: -40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.4 }}
        className="text-2xl md:text-5xl font-ovo ovo text-center"
      >
        My works
      </MotionH2>
      <MotionP
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.7 }}
        className="max-w-3xl sm:text-lg dark:text-gray-300 text-sm mx-auto mt-4 font-ovo ovo text-center"
      >
        Explore my collection of MERN stack projects, where modern design meets
        responsive, full-stack functionality and cutting-edge web technologies.
      </MotionP>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-6 my-16 mt-10">
        {projectsCurrentPage.length > 0 ? (
          projectsCurrentPage.map((project, index) => (
            <div key={index} className="flex">
              <ProjectCard {...project} />
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 col-span-full">
            No projects available at the moment.
          </p>
        )}
      </div>

      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-5xl mx-auto space-y-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-6">
            Work Experience
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 items-stretch">
            {experiencesCurrentPage.length > 0 ? (
              experiencesCurrentPage.map((exp, index) => (
                <div key={index} className="flex">
                  <ExperienceCard
                    companyName={exp.companyName}
                    role={exp.role}
                    description={exp.descreption}
                    startDate={new Date(exp.startDate) || null}
                    endDate={new Date(exp.endDate) || null}
                  />
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 col-span-full">
                No work experience available.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Projects Pagination */}
      <div className="mt-8">
        <Pagination
          total={projectsData.length}
          page={projectsPagination.page}
          onPageChange={projectsPagination.setPage}
          limit={projectsPagination.limit}
          onSearchChange={projectsPagination.setSearch}
          onFilterChange={projectsPagination.onFilterChange}
        />
      </div>

      {/* Experiences Pagination */}
      <div className="mt-4">
        <Pagination
          total={experiencesData.length}
          page={experiencesPagination.page}
          onPageChange={experiencesPagination.setPage}
          limit={experiencesPagination.limit}
          onSearchChange={experiencesPagination.setSearch}
          onFilterChange={experiencesPagination.onFilterChange}
        />
      </div>
    </div>
  );
};

export default ProjectsPage;
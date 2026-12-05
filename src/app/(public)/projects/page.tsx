import { getProjects } from "../../../actions/getProjects";
import { IProject } from "@/interfaces/projects.interfaces";
import { Metadata } from "next";
import ProjectsClient from "@/components/modules/projects/ProjectsClient";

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

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  try {
    const projects = await getProjects();
    return <ProjectsClient initialData={projects} initialPage={1} defaultLimit={10} />;
  } catch (error) {
    console.error("Error fetching projects:", error);
    return <ProjectsClient initialData={[]} initialPage={1} defaultLimit={10} />;
  }
}
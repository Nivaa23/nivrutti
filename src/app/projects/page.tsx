import type { Metadata } from "next";
import ProjectsArchive from "@/components/ProjectsArchive";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "All Projects",
  description:
    "Product design, dashboards, mobile apps and UX redesigns by Nivrutti Dandekar.",
  path: "/projects",
});

export default function ProjectsPage() {
  return <ProjectsArchive />;
}

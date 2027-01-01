import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseStudy from "@/components/CaseStudy";
import { getProject, projects } from "@/data/projects";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).id);
  if (!project) return { title: "Project Not Found" };

  return pageMetadata({
    title: `${project.name} Case Study`,
    description: project.caption,
    path: `/projects/${project.id}`,
    image: { url: project.thumbnail, alt: `${project.name} preview` },
  });
}

export default async function ProjectCaseStudyPage({ params }: Props) {
  const project = getProject((await params).id);
  if (!project) notFound();

  const { id, name } = getProject(project.nextProjectId) ?? projects[0];
  return <CaseStudy project={project} nextProject={{ id, name }} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseStudy from "@/components/CaseStudy";
import { getProject, projects } from "@/data/projects";
import { work } from "@/data/work";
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

  const index = work.findIndex((entry) => entry.id === project.id);
  if (index === -1) notFound();
  return <CaseStudy project={project} work={work[index]} next={work[(index + 1) % work.length]} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkDetail } from "../../content";
import { getAllProjects, getProject } from "../projects";

export function generateStaticParams() {
  return getAllProjects().map((w) => ({ slug: w.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const item = getProject(params.slug);
  return { title: item ? `${item.title} - Matthew Ball` : "Code - Matthew Ball" };
}

export default function CodeDetailPage({ params }: { params: { slug: string } }) {
  const item = getProject(params.slug);
  if (!item) notFound();
  return <WorkDetail item={item} backHref="/code" backLabel="Code" />;
}

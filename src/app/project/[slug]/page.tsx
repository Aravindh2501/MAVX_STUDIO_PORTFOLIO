import { Metadata } from "next";
import { notFound } from "next/navigation";
import { initDb } from "@/lib/db";
import { Project } from "@/types";
import ProjectDetailClient from "./ProjectDetailClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const db = await initDb();
    const result = await db.execute({
      sql: "SELECT * FROM projects WHERE slug = ?",
      args: [slug],
    });
    if (!result.rows.length) return { title: "Project Not Found" };
    const project = result.rows[0] as unknown as Project;
    return {
      title: `${project.title} — MAVX Studio`,
      description: project.description,
      openGraph: {
        title: project.title,
        description: project.description,
        images: [{ url: project.thumbnail_url }],
      },
    };
  } catch {
    return { title: "MAVX Studio" };
  }
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  try {
    const db = await initDb();
    const result = await db.execute({
      sql: "SELECT id FROM projects WHERE slug = ? AND published = 1",
      args: [slug],
    });
    if (!result.rows.length) notFound();
  } catch {
    notFound();
  }
  return <ProjectDetailClient slug={slug} />;
}

import type { Metadata } from "next";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { listProjects } from "@/server/content";
import { requireMember } from "@/server/session";

export const metadata: Metadata = { title: "Projects" };

export default async function Page() {
  await requireMember();
  return <ProjectsManager projects={await listProjects()} />;
}

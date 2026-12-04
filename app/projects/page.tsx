import { Suspense } from "react";
import { ListSkeleton } from "@/components/PageSkeleton";
import { ProjectsView } from "@/components/ProjectsView";
import { getClientOptions, getProjects } from "@/lib/data";

async function ProjectsContent() {
  const [projects, clients] = await Promise.all([
    getProjects(),
    getClientOptions(),
  ]);
  return <ProjectsView projects={projects} clients={clients} />;
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <ProjectsContent />
    </Suspense>
  );
}

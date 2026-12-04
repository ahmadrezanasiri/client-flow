import { Suspense } from "react";
import { ListSkeleton } from "@/components/PageSkeleton";
import { ProjectsView } from "@/components/ProjectsView";
import { getProjects } from "@/lib/data";

async function ProjectsContent() {
  const projects = await getProjects();
  return <ProjectsView initialProjects={projects} />;
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <ProjectsContent />
    </Suspense>
  );
}

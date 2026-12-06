import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ClientDetailView } from "@/components/ClientDetailView";
import { ClientDetailSkeleton } from "@/components/PageSkeleton";
import { getClientById } from "@/lib/data";

async function ClientDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await getClientById(id);

  if (!client) {
    notFound();
  }

  return <ClientDetailView client={client} />;
}

export default function ClientDetailPage({
  params,
}: PageProps<"/clients/[id]">) {
  return (
    <Suspense fallback={<ClientDetailSkeleton />}>
      <ClientDetailContent params={params} />
    </Suspense>
  );
}

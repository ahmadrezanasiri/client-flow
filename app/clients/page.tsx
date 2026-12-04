import { Suspense } from "react";
import { ClientsView } from "@/components/ClientsView";
import { ListSkeleton } from "@/components/PageSkeleton";
import { getClients } from "@/lib/data";

async function ClientsContent() {
  const clients = await getClients();
  return <ClientsView initialClients={clients} />;
}

export default function ClientsPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <ClientsContent />
    </Suspense>
  );
}

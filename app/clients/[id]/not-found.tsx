import { UserX } from "lucide-react";
import { NotFoundState } from "@/components/NotFoundState";

export default function ClientNotFound() {
  return (
    <NotFoundState
      icon={UserX}
      title="Client not found"
      description="This client profile may have been deleted or does not belong to your workspace."
      backHref="/clients"
      backLabel="Back to Clients"
    />
  );
}

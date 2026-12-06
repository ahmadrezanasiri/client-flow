import { FileX } from "lucide-react";
import { NotFoundState } from "@/components/NotFoundState";

export default function InvoiceNotFound() {
  return (
    <NotFoundState
      icon={FileX}
      title="Invoice not found"
      description="This project invoice could not be found or does not belong to your workspace."
      backHref="/projects"
      backLabel="Back to Projects"
    />
  );
}

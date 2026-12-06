import { Suspense } from "react";
import { notFound } from "next/navigation";
import { InvoiceSheet } from "@/components/InvoiceSheet";
import { InvoiceSkeleton } from "@/components/PageSkeleton";
import { getProjectInvoiceData } from "@/lib/data";

async function InvoiceContent({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const invoice = await getProjectInvoiceData(projectId);

  if (!invoice) {
    notFound();
  }

  return <InvoiceSheet invoice={invoice} />;
}

export default function InvoicePage({
  params,
}: PageProps<"/invoices/[projectId]">) {
  return (
    <Suspense fallback={<InvoiceSkeleton />}>
      <InvoiceContent params={params} />
    </Suspense>
  );
}

import { Suspense } from "react";
import { notFound } from "next/navigation";

import { RequestDetailsView } from "@/features/requests/views/RequestDetailsView";

export default async function UndeclaredRequestPage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  const id = Number(requestId);

  if (!/^[1-9]\d*$/.test(requestId) || !Number.isSafeInteger(id)) {
    notFound();
  }

  return (
    <Suspense fallback={<p>Загружаем заявку...</p>}>
      <RequestDetailsView requestId={id} />
    </Suspense>
  );
}

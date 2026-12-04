import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RequestsView } from "@/features/requests/views/RequestsView";

export default async function UndeclaredPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page: rawPage } = await params;
  const page = Number(rawPage);

  if (!/^[1-9]\d*$/.test(rawPage) || !Number.isSafeInteger(page)) {
    notFound();
  }

  return (
    <Suspense fallback={<p>Загружаем заявки...</p>}>
      <RequestsView page={page} status="undeclared" />
    </Suspense>
  );
}

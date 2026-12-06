import { Suspense } from "react";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { connection } from "next/server";

import { getQueryClient } from "@/lib/queryClient";
import { fetchNoteById } from "@/lib/api/serverApi";
import NotePreview from "@/components/NotePreview/NotePreview";

interface Props {
  params: Promise<{ id: string }>;
}

async function NotePreviewContent({ params }: Props) {
  await connection();

  const { id } = await params;
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["note", id],
    queryFn: () => fetchNoteById(id),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotePreview id={id} />
    </HydrationBoundary>
  );
}

export default function NotePreviewPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading note...</p>}>
      <NotePreviewContent params={params} />
    </Suspense>
  );
}
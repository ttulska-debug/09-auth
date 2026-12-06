import { Suspense } from "react";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { connection } from "next/server";

import { getQueryClient } from "@/lib/queryClient";
import { fetchNoteById } from "@/lib/api/serverApi";
import NoteDetailsClient from "@/components/NoteDetails/NoteDetails";

type Props = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Note | NoteHub",
  description: "View your note in NoteHub.",
};

async function NoteDetailsContent({ params }: Props) {
  await connection();

  const { id } = await params;
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["note", id],
    queryFn: () => fetchNoteById(id),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NoteDetailsClient />
    </HydrationBoundary>
  );
}

export default function NoteDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading note...</p>}>
      <NoteDetailsContent params={params} />
    </Suspense>
  );
}
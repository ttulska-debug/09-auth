import { Suspense } from "react";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";

import { getQueryClient } from "@/lib/queryClient";
import { fetchNotes } from "@/lib/api/serverApi";
import type { NoteTag } from "@/types/note";

import NotesClient from "./Notes.client";

type Props = {
  params: Promise<{ slug: string[] }>;
};

const tags: NoteTag[] = [
  "Todo",
  "Work",
  "Personal",
  "Meeting",
  "Shopping",
];

function getTag(selectedTag: string): NoteTag | undefined {
  if (selectedTag === "all") {
    return undefined;
  }

  return tags.includes(selectedTag as NoteTag)
    ? (selectedTag as NoteTag)
    : undefined;
}

async function NotesContent({ params }: Props) {
  const { slug } = await params;
  const tag = getTag(slug[0]);

  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["notes", 1, "", tag ?? ""],
    queryFn: () =>
      fetchNotes({
        page: 1,
        perPage: 12,
        search: "",
        tag,
      }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient tag={tag} />
    </HydrationBoundary>
  );
}

export default function NotesPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading notes...</p>}>
      <NotesContent params={params} />
    </Suspense>
  );
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const selectedTag = slug[0];

  const isAllNotes = selectedTag === "all";
  const title = isAllNotes
    ? "All Notes | NoteHub"
    : `${selectedTag} Notes | NoteHub`;

  const description = isAllNotes
    ? "View and manage all your personal notes in NoteHub."
    : `View and manage your ${selectedTag} notes in NoteHub.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://notehub.com/notes/filter/${selectedTag}`,
      images: [
        {
          url: "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg",
          width: 1200,
          height: 630,
          alt: "NoteHub - Notes",
        },
      ],
    },
  };
}
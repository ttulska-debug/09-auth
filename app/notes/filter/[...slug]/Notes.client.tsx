"use client";

import { useState } from "react";
import Link from "next/link";

import {
  useQuery,
  keepPreviousData,
} from "@tanstack/react-query";

import { useDebouncedCallback } from "use-debounce";

import { fetchNotes } from "@/lib/api";
import type { NoteTag } from "@/types/note";

import NoteList from "@/components/NoteList/NoteList";
import Pagination from "@/components/Pagination/Pagination";
import SearchBox from "@/components/SearchBox/SearchBox";

import css from "@/components/NotePage/NotePage.module.css";

const PER_PAGE = 12;

interface NotesClientProps {
  tag?: NoteTag;
}

export default function NotesClient({ tag }: NotesClientProps) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const updateSearch = useDebouncedCallback(
    (value: string) => {
      setSearch(value);
      setPage(1);
    },
    400
  );

  const {
    data,
    isPending,
    isError,
    error,
    isPlaceholderData,
  } = useQuery({
    queryKey: ["notes", page, search, tag ?? ""],
    queryFn: () =>
      fetchNotes({
        page,
        perPage: PER_PAGE,
        search,
        tag,
      }),
    placeholderData: keepPreviousData,
  });

  return (
    <main className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onSearch={updateSearch} />

        {data && data.totalPages > 1 && (
          <Pagination
            pageCount={data.totalPages}
            currentPage={page}
            onPageChange={setPage}
          />
        )}

        <Link
          href="/notes/action/create"
          className={css.button}
        >
          Create note +
        </Link>
      </header>

      {isPending && (
        <p className={css.message}>Loading notes...</p>
      )}

      {isError && (
        <p className={css.error}>
          Could not load notes: {error.message}
        </p>
      )}

      {isPlaceholderData && (
        <p className={css.message}>Loading notes...</p>
      )}

      {!isPending &&
        !isError &&
        !isPlaceholderData &&
        data?.notes.length === 0 && (
          <p className={css.message}>
            No notes found. Create your first note!
          </p>
        )}

      {data && data.notes.length > 0 && (
        <NoteList notes={data.notes} />
      )}
    </main>
  );
}
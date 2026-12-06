"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createNote, type CreateNotePayload } from "@/lib/api/clientApi";
import type { NoteTag } from "@/types/note";
import { useNoteStore } from "@/lib/store/noteStore";

import css from "./NoteForm.module.css";

const tags: NoteTag[] = [
  "Todo",
  "Work",
  "Personal",
  "Meeting",
  "Shopping",
];

export default function NoteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const draft = useNoteStore((state) => state.draft);
  const setDraft = useNoteStore((state) => state.setDraft);
  const clearDraft = useNoteStore((state) => state.clearDraft);

  const [error, setError] = useState("");

  const createMutation = useMutation({
    mutationFn: createNote,
  });

  const formAction = async (formData: FormData) => {
    setError("");

    const values: CreateNotePayload = {
      title: String(formData.get("title") ?? ""),
      content: String(formData.get("content") ?? ""),
      tag: String(formData.get("tag") ?? "Todo") as NoteTag,
    };

    try {
      await createMutation.mutateAsync(values);

      clearDraft();

      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      router.push("/notes/filter/all");
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <form className={css.form} action={formAction}>
      <label className={css.label} htmlFor="title">
        Title
      </label>

      <input
        className={css.input}
        id="title"
        name="title"
        type="text"
        placeholder="Enter note title"
        defaultValue={draft.title}
        minLength={3}
        maxLength={50}
        required
        onChange={(event) =>
          setDraft({ title: event.target.value })
        }
      />

      <label className={css.label} htmlFor="content">
        Content
      </label>

      <textarea
        className={css.textarea}
        id="content"
        name="content"
        placeholder="Enter note content"
        defaultValue={draft.content}
        maxLength={500}
        onChange={(event) =>
          setDraft({ content: event.target.value })
        }
      />

      <label className={css.label} htmlFor="tag">
        Tag
      </label>

      <select
        className={css.select}
        id="tag"
        name="tag"
        defaultValue={draft.tag}
        required
        onChange={(event) =>
          setDraft({ tag: event.target.value as NoteTag })
        }
      >
        {tags.map((tag) => (
          <option key={tag} value={tag}>
            {tag}
          </option>
        ))}
      </select>

      {(error || createMutation.isError) && (
        <p className={css.error}>
          {error || "Something went wrong. Please try again."}
        </p>
      )}

      <div className={css.actions}>
        <button
          className={css.button}
          type="button"
          onClick={() => router.back()}
        >
          Cancel
        </button>

        <button
          className={css.button}
          type="submit"
          disabled={createMutation.isPending}
        >
          {createMutation.isPending
            ? "Creating..."
            : "Create note"}
        </button>
      </div>
    </form>
  );
}

import { cookies } from "next/headers";
import type { AxiosResponse } from "axios";

import api from "./api";
import type { Note } from "@/types/note";
import type { User } from "@/types/user";
import type {
  FetchNotesParams,
  FetchNotesResponse,
} from "./clientApi";

// NOTES

export async function fetchNotes({
  page,
  perPage,
  search = "",
  tag,
}: FetchNotesParams): Promise<FetchNotesResponse> {
  const cookieStore = await cookies();

  const response: AxiosResponse<FetchNotesResponse> = await api.get(
    "/notes",
    {
      params: {
        page,
        perPage,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(tag ? { tag } : {}),
      },
      headers: {
        Cookie: cookieStore.toString(),
      },
    }
  );

  return response.data;
}

export async function fetchNoteById(id: string): Promise<Note> {
  const cookieStore = await cookies();

  const response: AxiosResponse<Note> = await api.get(`/notes/${id}`, {
    headers: {
      Cookie: cookieStore.toString(),
    },
  });

  return response.data;
}

// AUTH

export async function getMe(): Promise<User> {
  const cookieStore = await cookies();

  const response: AxiosResponse<User> = await api.get("/users/me", {
    headers: {
      Cookie: cookieStore.toString(),
    },
  });

  return response.data;
}

export async function checkSession(
  cookieHeader?: string
): Promise<AxiosResponse<{ success: boolean }>> {
  let cookie = cookieHeader;

  if (cookie === undefined) {
    const cookieStore = await cookies();
    cookie = cookieStore.toString();
  }

  return api.get<{ success: boolean }>("/auth/session", {
    headers: {
      Cookie: cookie,
    },
  });
}
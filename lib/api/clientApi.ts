import type { AxiosResponse } from "axios";
import api from "./api";

import type { Note, NoteTag } from "@/types/note";
import type { User } from "@/types/user";

// NOTES

export interface FetchNotesParams {
  page: number;
  perPage: number;
  search?: string;
  tag?: NoteTag;
}

export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

export interface CreateNotePayload {
  title: string;
  content: string;
  tag: NoteTag;
}

export type CreateNoteResponse = Note;
export type DeleteNoteResponse = Note;

// AUTH

export interface RegisterPayload {
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdateMePayload {
  username: string;
}

// NOTES FUNCTIONS

export async function fetchNotes({
  page,
  perPage,
  search = "",
  tag,
}: FetchNotesParams): Promise<FetchNotesResponse> {
  const response: AxiosResponse<FetchNotesResponse> =
    await api.get("/notes", {
      params: {
        page,
        perPage,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(tag ? { tag } : {}),
      },
    });

  return response.data;
}

export async function fetchNoteById(id: string): Promise<Note> {
  const response: AxiosResponse<Note> = await api.get(`/notes/${id}`);

  return response.data;
}

export async function createNote(
  payload: CreateNotePayload
): Promise<CreateNoteResponse> {
  const response: AxiosResponse<CreateNoteResponse> =
    await api.post("/notes", payload);

  return response.data;
}

export async function deleteNote(id: string): Promise<DeleteNoteResponse> {
  const response: AxiosResponse<DeleteNoteResponse> =
    await api.delete(`/notes/${id}`);

  return response.data;
}

// AUTH FUNCTIONS

export async function register(payload: RegisterPayload): Promise<User> {
  const response: AxiosResponse<User> = await api.post(
    "/auth/register",
    payload
  );

  return response.data;
}

export async function login(payload: LoginPayload): Promise<User> {
  const response: AxiosResponse<User> = await api.post(
    "/auth/login",
    payload
  );

  return response.data;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}

export async function checkSession(): Promise<boolean> {
  try {
    const response = await api.get<{ success: boolean }>("/auth/session");
    return response.data.success;
  } catch {
    return false;
  }
}

export async function getMe(): Promise<User> {
  const response: AxiosResponse<User> = await api.get("/users/me");

  return response.data;
}

export async function updateMe(
  payload: UpdateMePayload
): Promise<User> {
  const response: AxiosResponse<User> = await api.patch(
    "/users/me",
    payload
  );

  return response.data;
}

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<{ url: string }>("/upload", formData);

  return response.data.url;
}
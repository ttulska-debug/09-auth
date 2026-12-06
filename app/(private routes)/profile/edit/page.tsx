"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import AvatarPicker from "@/components/AvatarPicker/AvatarPicker";
import { updateMe, uploadImage } from "@/lib/api/clientApi";
import useAuthStore from "@/lib/store/authStore";

import css from "@/components/EditProfilePage/EditProfilePage.module.css";

export default function EditProfilePage() {
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [username, setUsername] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Оновлюємо username після завантаження користувача зі store
  useEffect(() => {
    if (user) {
      setUsername(user.username ?? "");
    }
  }, [user?.username]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      setError("Username cannot be empty.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      // Якщо користувач вибрав нове фото — завантажуємо його
      let avatar = user?.avatar ?? "";

      if (imageFile) {
        avatar = await uploadImage(imageFile);
      }

      // Оновлюємо профіль
      const updatedUser = await updateMe({
        username: trimmedUsername,
        ...(imageFile ? { avatar } : {}),
      });

      // Оновлюємо Zustand
      setUser(updatedUser);

      router.push("/profile");
      router.refresh();
    } catch {
      setError("Failed to update profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleCancel() {
    router.push("/profile");
  }

  if (!user) {
    return (
      <main className={css.mainContent}>
        <div className={css.profileCard}>
          <p>Loading profile...</p>
        </div>
      </main>
    );
  }

  return (
    <main className={css.mainContent}>
      <div className={css.profileCard}>
        <h1 className={css.formTitle}>Edit Profile</h1>

        <form className={css.profileInfo} onSubmit={handleSubmit}>
          <AvatarPicker
            profilePhotoUrl={user.avatar}
            onChangePhoto={setImageFile}
          />

          <div className={css.usernameWrapper}>
            <label htmlFor="username">Username:</label>

            <input
              id="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className={css.input}
              required
            />
          </div>

          <p>Email: {user.email}</p>

          {error && <p role="alert">{error}</p>}

          <div className={css.actions}>
            <button
              type="submit"
              className={css.saveButton}
              disabled={isLoading}
            >
              {isLoading ? "Saving..." : "Save"}
            </button>

            <button
              type="button"
              className={css.cancelButton}
              onClick={handleCancel}
              disabled={isLoading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
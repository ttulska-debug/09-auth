"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Image from "next/image";

import css from "./AvatarPicker.module.css";

interface Props {
  profilePhotoUrl?: string;
  onChangePhoto: (file: File | null) => void;
}

export default function AvatarPicker({
  profilePhotoUrl,
  onChangePhoto,
}: Props) {
  const [previewUrl, setPreviewUrl] = useState(profilePhotoUrl ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    setPreviewUrl(profilePhotoUrl ?? "");
  }, [profilePhotoUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setError("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Only images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Maximum file size is 5 MB.");
      event.target.value = "";
      return;
    }

    onChangePhoto(file);

    const reader = new FileReader();

    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    setPreviewUrl("");
    setError("");
    onChangePhoto(null);
  };

  return (
    <div>
      <div className={css.picker}>
        {previewUrl && (
          <Image
            src={previewUrl}
            alt="Profile avatar"
            width={300}
            height={300}
            className={css.avatar}
            unoptimized
            priority
          />
        )}

        <label className={css.wrapper}>
          {previewUrl ? "Change photo" : "📷 Choose photo"}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className={css.input}
          />
        </label>

        {previewUrl && (
          <button
            type="button"
            className={css.remove}
            onClick={handleRemove}
            aria-label="Remove photo"
          >
            ✕
          </button>
        )}
      </div>

      {error && <p className={css.error}>{error}</p>}
    </div>
  );
}
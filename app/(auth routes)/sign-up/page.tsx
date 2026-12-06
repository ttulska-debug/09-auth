
"use client";

import { useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";

import { register } from "@/lib/api/clientApi";
import useAuthStore from "@/lib/store/authStore";

import css from "../../../components/SignUpPage/SignUpPage.module.css";

type FormSubmitHandler = NonNullable<
  ComponentProps<"form">["onSubmit"]
>;

export default function SignUpPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit: FormSubmitHandler = async (event) => {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      const user = await register({
        email,
        password,
      });

      setUser(user);

      router.push("/profile");
      router.refresh();
    } catch {
      setError("Registration failed. Please check your data and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={css.mainContent}>
      <h1 className={css.formTitle}>Sign up</h1>

      <form className={css.form} onSubmit={handleSubmit}>
        <div className={css.formGroup}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            className={css.input}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className={css.formGroup}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            className={css.input}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <div className={css.actions}>
          <button
            type="submit"
            className={css.submitButton}
            disabled={isLoading}
          >
            {isLoading ? "Registering..." : "Register"}
          </button>
        </div>

        {error && <p className={css.error}>{error}</p>}
      </form>
    </main>
  );
}
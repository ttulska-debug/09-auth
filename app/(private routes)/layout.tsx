import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default async function PrivateLayout({ children }: Props) {
  await connection();

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken");
  const refreshToken = cookieStore.get("refreshToken");

  if (!accessToken && !refreshToken) {
    redirect("/sign-in");
  }

  return <>{children}</>;
}

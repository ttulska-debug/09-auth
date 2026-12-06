import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { checkSession } from "@/lib/api/serverApi";

type Props = {
  children: ReactNode;
};

export default async function PrivateLayout({ children }: Props) {
  const isAuthenticated = await checkSession();

  if (!isAuthenticated) {
    redirect("/sign-in");
  }

  return <>{children}</>;
}

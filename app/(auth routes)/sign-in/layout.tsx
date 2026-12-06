import type { ReactNode } from "react";

export const instant = false;

type Props = {
  children: ReactNode;
};

export default function SignInLayout({ children }: Props) {
  return <>{children}</>;
}
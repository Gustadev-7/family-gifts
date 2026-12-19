import { redirect } from "next/navigation";
import { getSessao } from "@/lib/auth";

// Every page in (app) needs a valid session. This is the real check;
// proxy.ts only looks for the cookie.
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getSessao())) redirect("/entrar");
  return children;
}

import { redirect } from "next/navigation";

// "/" has no screen of its own: the proxy sends visitors without a session to /entrar.
export default function Raiz() {
  redirect("/inicio");
}

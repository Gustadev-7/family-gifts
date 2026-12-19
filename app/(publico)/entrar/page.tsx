import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Etiqueta } from "@/components/Etiqueta";
import { Marca } from "@/components/Marca";
import { getSessao } from "@/lib/auth";
import { eventoPublico } from "@/lib/db/eventos";
import styles from "./entrar.module.css";

export const metadata: Metadata = { title: "Entrar · Amigo Secreto" };

export default async function EntrarPage() {
  if (await getSessao()) redirect("/inicio");
  const evento = await eventoPublico();

  return (
    <main className={styles.app}>
      <div className={styles.login}>
        <Marca grupo={evento?.nome} tamanho="grande" />
        <Etiqueta organizador={evento?.organizador ?? null} />
      </div>
    </main>
  );
}

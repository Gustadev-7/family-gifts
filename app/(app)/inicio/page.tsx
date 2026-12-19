import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BotaoSair } from "@/components/BotaoSair";
import { Marca } from "@/components/Marca";
import { getSessao } from "@/lib/auth";
import styles from "./inicio.module.css";

export const metadata: Metadata = { title: "Início · Amigo Secreto" };

// Temporary home screen to check the login. Replaced in stage 7.
export default async function InicioPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/entrar");
  const { participante, evento } = sessao;

  return (
    <main className={styles.app}>
      <Marca grupo={evento.nome} />
      <section className={styles.bloco}>
        <h1 className={styles.titulo}>Oi, {participante.nome}</h1>
        <p className={styles.sub}>
          Você entrou no amigo secreto da {evento.nome}
          {participante.organizador ? " como quem organiza" : ""}.
        </p>
        <BotaoSair />
      </section>
    </main>
  );
}

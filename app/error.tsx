"use client";

import { useEffect } from "react";
import { Marca } from "@/components/Marca";
import styles from "./error.module.css";

// Friendly fallback when something fails on the server (e.g. the database is waking up).
// Never shows technical details to the family.
export default function Erro({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={styles.app}>
      <Marca />
      <section className={styles.bloco}>
        <h1 className={styles.titulo}>Deu um problema aqui</h1>
        <p className={styles.sub}>
          O site não conseguiu carregar agora. Espere um pouco e tente de novo.
        </p>
        <button type="button" className={styles.btn} onClick={() => retry()}>
          Tentar de novo
        </button>
      </section>
    </main>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./BotaoSair.module.css";

// RF06: ends the session on this device.
export function BotaoSair() {
  const router = useRouter();
  const [saindo, setSaindo] = useState(false);

  async function sair() {
    setSaindo(true);
    await fetch("/api/sair", { method: "POST" }).catch(() => null);
    router.replace("/entrar");
    router.refresh();
  }

  return (
    <button
      type="button"
      className={styles.btn}
      onClick={sair}
      disabled={saindo}
    >
      {saindo ? "Saindo…" : "Sair"}
    </button>
  );
}

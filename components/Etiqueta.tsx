"use client";

import { useRouter } from "next/navigation";
import {
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import styles from "./Etiqueta.module.css";

const TAMANHO = 6;
const MSG_FALTAM = "Faltam dígitos no código.";
const MSG_FALHA_REDE =
  "Não deu para entrar agora. Confira sua internet e tente de novo.";

type Props = { organizador: string | null };

// T1: gift tag with the 6-digit code (RF03, RF04). Texts copied from the prototype.
export function Etiqueta({ organizador }: Props) {
  const router = useRouter();
  const campos = useRef<(HTMLInputElement | null)[]>([]);
  const [digitos, setDigitos] = useState<string[]>(() =>
    Array(TAMANHO).fill(""),
  );
  const [erro, setErro] = useState("");
  const [treme, setTreme] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const quem = organizador ?? "quem organiza";

  useEffect(() => {
    campos.current[0]?.focus();
  }, []);

  function falha(mensagem: string, foco: number, limpar: boolean) {
    setErro(mensagem);
    if (limpar) setDigitos(Array(TAMANHO).fill(""));
    setTreme(true);
    setTimeout(() => setTreme(false), 400);
    setTimeout(() => campos.current[foco]?.focus(), 0);
  }

  async function entrar(valores: string[]) {
    if (enviando) return;
    const codigo = valores.join("");
    if (codigo.length < TAMANHO) {
      falha(MSG_FALTAM, codigo.length, false);
      return;
    }
    setEnviando(true);
    try {
      const resposta = await fetch("/api/entrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo }),
      });
      if (resposta.ok) {
        router.replace("/inicio");
        router.refresh();
        return;
      }
      const dados = (await resposta.json().catch(() => null)) as {
        erro?: string;
      } | null;
      falha(dados?.erro ?? MSG_FALHA_REDE, 0, true);
    } catch {
      falha(MSG_FALHA_REDE, 0, false);
    }
    setEnviando(false);
  }

  function aoDigitar(i: number, valor: string) {
    setErro("");
    const digito = valor.replace(/\D/g, "").slice(-1);
    const novos = [...digitos];
    novos[i] = digito;
    setDigitos(novos);
    if (digito && i < TAMANHO - 1) campos.current[i + 1]?.focus();
    if (novos.every(Boolean)) void entrar(novos);
  }

  function aoApertar(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digitos[i] && i > 0)
      campos.current[i - 1]?.focus();
  }

  function aoColar(e: ClipboardEvent<HTMLInputElement>) {
    const texto = (e.clipboardData.getData("text") || "")
      .replace(/\D/g, "")
      .slice(0, TAMANHO);
    if (!texto) return;
    e.preventDefault();
    setErro("");
    const novos = Array.from({ length: TAMANHO }, (_, j) => texto[j] ?? "");
    setDigitos(novos);
    campos.current[Math.min(texto.length, TAMANHO - 1)]?.focus();
    if (texto.length === TAMANHO) void entrar(novos);
  }

  function aoEnviar(e: FormEvent) {
    e.preventDefault();
    void entrar(digitos);
  }

  return (
    <>
      <svg
        className={styles.cordao}
        width="120"
        height="70"
        viewBox="0 0 120 70"
        aria-hidden="true"
      >
        <path
          d="M8 0 C 30 40, 52 52, 60 66 C 68 52, 92 40, 112 0"
          fill="none"
          stroke="#f3e4c8"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <form
        className={`${styles.etiqueta} ${treme ? styles.treme : ""}`}
        onSubmit={aoEnviar}
        autoComplete="off"
        noValidate
      >
        <p className={styles.para}>
          <span>Seu código</span>
        </p>
        <p className={styles.rot} id="rotCod">
          Está na mensagem que {quem} te mandou.
        </p>
        <div className={styles.pin} role="group" aria-labelledby="rotCod">
          {digitos.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                campos.current[i] = el;
              }}
              value={d}
              onChange={(e) => aoDigitar(i, e.target.value)}
              onKeyDown={(e) => aoApertar(i, e)}
              onPaste={aoColar}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={2}
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Dígito ${i + 1}`}
              aria-invalid={erro ? true : undefined}
              disabled={enviando}
            />
          ))}
        </div>
        <p className={styles.erro} aria-live="polite">
          {erro}
        </p>
        <button className={styles.btn} type="submit" disabled={enviando}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
        <p className={styles.ajuda}>
          Não recebeu ou perdeu? Peça pra <b>{quem}</b> te mandar de novo.
        </p>
      </form>
    </>
  );
}

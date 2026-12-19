import styles from "./Marca.module.css";

type Props = {
  grupo?: string | null;
  tamanho?: "grande" | "normal" | "pequeno";
};

export function Marca({ grupo, tamanho = "normal" }: Props) {
  return (
    <header className={`${styles.marca} ${styles[tamanho]}`}>
      <div className={styles.logo}>Amigo Secreto</div>
      {grupo && tamanho !== "pequeno" && (
        <div className={styles.grupo}>{grupo}</div>
      )}
    </header>
  );
}

export default function Botao({ variante = "primario", largo = false, gravando = false, className = "", ...resto }) {
  const classes = [
    "botao",
    variante === "secundario" && "botao--secundario",
    largo && "botao--largo",
    gravando && "botao--gravando",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <button type="button" className={classes} {...resto} />;
}

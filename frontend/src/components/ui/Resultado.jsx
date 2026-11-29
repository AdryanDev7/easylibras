import Medidor from "./Medidor.jsx";

// Resultado em destaque (letra ou sinal) com barra de confiança e detalhe.
// `tamanho="grande"` é usado para a letra do alfabeto.
export default function Resultado({ principal, detalhe, valor, baixa = false, incerto = false, tamanho }) {
  const classes = [
    "resultado__principal",
    tamanho === "grande" && "resultado__principal--letra",
    incerto && "resultado__principal--incerto",
  ].filter(Boolean).join(" ");

  return (
    <>
      <div className="resultado">
        <span className={classes}>{principal}</span>
      </div>
      <Medidor valor={valor} baixa={baixa} />
      <p className="resultado__detalhe">{detalhe}</p>
    </>
  );
}

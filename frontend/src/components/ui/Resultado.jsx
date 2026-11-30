import Medidor from "./Medidor.jsx";

// Resultado em destaque (letra ou sinal) com barra de confiança e detalhe.
// Mesmo tamanho nas duas abas, para o cartão ficar igual em Alfabeto e Sinais.
export default function Resultado({ principal, detalhe, valor, baixa = false, incerto = false }) {
  const classes = ["resultado__principal", incerto && "resultado__principal--incerto"].filter(Boolean).join(" ");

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
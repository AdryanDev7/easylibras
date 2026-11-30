import CartaoResultado from "../ui/CartaoResultado.jsx";

const FASES = {
  aguardando: { texto: "Aguardando", classe: "" },
  gravando: { texto: "Gravando", classe: " fase--gravando" },
  reconhecendo: { texto: "Reconhecendo", classe: " fase--processando" },
};

const DETALHE_INICIAL = "Faça o sinal e abaixe as mãos para ver o resultado";

// Traduz o resultado do hook no que o cartão mostra.
function descrever(resultado) {
  if (!resultado) return { principal: "", detalhe: DETALHE_INICIAL, valor: 0, incerto: false, baixa: false };
  if (resultado.tipo === "reconhecido") {
    return {
      principal: resultado.nome,
      detalhe: `Confiança: ${resultado.confianca}%`,
      valor: resultado.confianca / 100,
      incerto: false,
      baixa: resultado.confianca < 30,
    };
  }
  if (resultado.tipo === "incerto") {
    return { principal: "Não reconhecido", detalhe: resultado.detalhe, valor: 0, incerto: true, baixa: true };
  }
  return { principal: "Erro", detalhe: resultado.detalhe, valor: 0, incerto: true, baixa: true };
}

export default function ResultadoSinais({ sinais }) {
  const fase = FASES[sinais.fase];
  return (
    <CartaoResultado
      titulo="Sinal reconhecido"
      selo={<span className={`fase${fase.classe}`}>{fase.texto}</span>}
      {...descrever(sinais.resultado)}
    />
  );
}
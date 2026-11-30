import Cartao from "../ui/Cartao.jsx";
import CartaoTexto from "../ui/CartaoTexto.jsx";
import Resultado from "../ui/Resultado.jsx";

const FASES = {
  aguardando: { texto: "Aguardando", classe: "" },
  gravando: { texto: "Gravando", classe: " fase--gravando" },
  reconhecendo: { texto: "Reconhecendo", classe: " fase--processando" },
};

const DETALHE_INICIAL = "Faça o sinal e abaixe as mãos para ver o resultado";

// Traduz o resultado do hook no que o cartão mostra.
function descrever(resultado) {
  if (!resultado) return { principal: "", detalhe: DETALHE_INICIAL, barra: 0, incerto: false, baixa: false };
  if (resultado.tipo === "reconhecido") {
    return {
      principal: resultado.nome,
      detalhe: `Confiança: ${resultado.confianca}%`,
      barra: resultado.confianca / 100,
      incerto: false,
      baixa: resultado.confianca < 30,
    };
  }
  if (resultado.tipo === "incerto") {
    return { principal: "Não reconhecido", detalhe: resultado.detalhe, barra: 0, incerto: true, baixa: true };
  }
  return { principal: "Erro", detalhe: resultado.detalhe, barra: 0, incerto: true, baixa: true };
}

export default function PainelSinais({ sinais }) {
  const fase = FASES[sinais.fase];
  const { principal, detalhe, barra, incerto, baixa } = descrever(sinais.resultado);

  return (
    <aside className="painel" aria-label="Resultado dos sinais">
      <Cartao titulo="Sinal reconhecido" acoes={<span className={`fase${fase.classe}`}>{fase.texto}</span>}>
        <Resultado principal={principal} detalhe={detalhe} valor={barra} baixa={baixa} incerto={incerto} />
      </Cartao>

      <CartaoTexto
        titulo="Frase"
        texto={sinais.frase}
        aoApagar={sinais.apagar}
        aoLimpar={sinais.limpar}
        aoPontuar={sinais.pontuar}
      />
    </aside>
  );
}
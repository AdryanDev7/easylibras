import { nomeDoSinal } from "../../config";
import Cartao from "../ui/Cartao.jsx";
import GrupoBotoes from "../ui/GrupoBotoes.jsx";
import ListaEtiquetas from "../ui/ListaEtiquetas.jsx";
import Resultado from "../ui/Resultado.jsx";
import TextoSaida from "../ui/TextoSaida.jsx";
import OpcoesSinais from "./OpcoesSinais.jsx";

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

export default function PainelSinais({ sinais, listaSinais }) {
  const fase = FASES[sinais.fase];
  const { principal, detalhe, barra, incerto, baixa } = descrever(sinais.resultado);
  const ativo = sinais.resultado?.tipo === "reconhecido" ? sinais.resultado.sinal : null;

  return (
    <aside className="painel" aria-label="Resultado dos sinais">
      <Cartao titulo="Sinal reconhecido" acoes={<span className={`fase${fase.classe}`}>{fase.texto}</span>}>
        <Resultado principal={principal} detalhe={detalhe} valor={barra} baixa={baixa} incerto={incerto} />
      </Cartao>

      <Cartao
        titulo="Frase"
        acoes={
          <GrupoBotoes
            itens={[
              { rotulo: "Apagar", aoClicar: sinais.apagar, dica: "Apagar última palavra (Backspace)" },
              { rotulo: "Limpar", aoClicar: sinais.limpar, dica: "Limpar (tecla C)" },
            ]}
          />
        }
      >
        <TextoSaida>{sinais.frase}</TextoSaida>
      </Cartao>

      <OpcoesSinais
        opcoes={sinais.opcoes}
        aoMudar={sinais.definirOpcao}
        gravandoManual={sinais.gravandoManual}
        aoAlternarGravacao={sinais.alternarGravacao}
      />

      <Cartao titulo="Sinais cadastrados">
        <ListaEtiquetas
          {...listaSinais}
          ativo={ativo}
          rotulo={nomeDoSinal}
          mensagemErro="Modelo de sinais não carregado. Rode: python -m core_ai.treinar_sinais"
        />
      </Cartao>
    </aside>
  );
}

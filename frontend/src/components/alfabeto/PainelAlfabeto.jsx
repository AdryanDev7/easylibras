import { ALFABETO } from "../../config";
import Cartao from "../ui/Cartao.jsx";
import GrupoBotoes from "../ui/GrupoBotoes.jsx";
import ListaEtiquetas from "../ui/ListaEtiquetas.jsx";
import Resultado from "../ui/Resultado.jsx";
import TextoSaida from "../ui/TextoSaida.jsx";

export default function PainelAlfabeto({ leitura, texto, letras, aoEspaco, aoApagar, aoLimpar }) {
  const confiavel = leitura.confianca >= ALFABETO.confMinima;
  const detalhe = leitura.ativa
    ? `Confiança: ${(leitura.confianca * 100).toFixed(0)}%`
    : "Mostre a mão para a câmera";

  return (
    <aside className="painel" aria-label="Resultado do alfabeto">
      <Cartao titulo="Letra detectada">
        <Resultado
          tamanho="grande"
          principal={leitura.letra ?? ""}
          valor={leitura.confianca}
          baixa={!confiavel}
          detalhe={detalhe}
        />
      </Cartao>

      <Cartao
        titulo="Texto"
        acoes={
          <GrupoBotoes
            itens={[
              { rotulo: "Espaço", aoClicar: aoEspaco, dica: "Espaço (barra de espaço)" },
              { rotulo: "Apagar", aoClicar: aoApagar, dica: "Apagar (Backspace)" },
              { rotulo: "Limpar", aoClicar: aoLimpar, dica: "Limpar (tecla C)" },
            ]}
          />
        }
      >
        <TextoSaida>{texto}</TextoSaida>
      </Cartao>

      <Cartao titulo="Letras que o modelo conhece">
        <ListaEtiquetas
          {...letras}
          ativo={leitura.letra}
          mensagemErro="Modelo do alfabeto não carregado. Rode: python -m core_ai.train"
        />
      </Cartao>
    </aside>
  );
}

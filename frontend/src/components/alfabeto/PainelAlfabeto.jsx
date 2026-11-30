import { ALFABETO } from "../../config";
import Cartao from "../ui/Cartao.jsx";
import CartaoTexto from "../ui/CartaoTexto.jsx";
import Resultado from "../ui/Resultado.jsx";

export default function PainelAlfabeto({ leitura, texto, aoEspaco, aoApagar, aoLimpar, aoPontuar }) {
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

      <CartaoTexto
        titulo="Texto"
        texto={texto}
        aoEspaco={aoEspaco}
        aoApagar={aoApagar}
        aoLimpar={aoLimpar}
        aoPontuar={aoPontuar}
      />
    </aside>
  );
}

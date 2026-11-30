import { ALFABETO } from "../../config";
import CartaoResultado from "../ui/CartaoResultado.jsx";

export default function ResultadoAlfabeto({ leitura }) {
  const confiavel = leitura.confianca >= ALFABETO.confMinima;
  const detalhe = leitura.ativa
    ? `Confiança: ${(leitura.confianca * 100).toFixed(0)}%`
    : "Mostre a mão para a câmera";
  const selo = leitura.ativa
    ? { texto: "Detectando", classe: " fase--processando" }
    : { texto: "Aguardando", classe: "" };

  return (
    <CartaoResultado
      titulo="Letra detectada"
      selo={<span className={`fase${selo.classe}`}>{selo.texto}</span>}
      principal={leitura.letra ?? ""}
      valor={leitura.confianca}
      baixa={!confiavel}
      detalhe={detalhe}
    />
  );
}
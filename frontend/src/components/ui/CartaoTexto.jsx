// Cartão com o texto montado, os botões de edição e a pontuação.
// Sem `aoEspaco` o botão Espaço não aparece (aba Sinais).
import BarraPontuacao from "./BarraPontuacao.jsx";
import Cartao from "./Cartao.jsx";
import GrupoBotoes from "./GrupoBotoes.jsx";
import TextoSaida from "./TextoSaida.jsx";

export default function CartaoTexto({ titulo, texto, aoEspaco, aoApagar, aoLimpar, aoPontuar }) {
  const botoes = [
    aoEspaco && { rotulo: "Espaço", aoClicar: aoEspaco, dica: "Espaço (barra de espaço)" },
    { rotulo: "Apagar", aoClicar: aoApagar, dica: "Apagar (Backspace). Segure para apagar rápido", repetir: true },
    { rotulo: "Limpar", aoClicar: aoLimpar, dica: "Limpar tudo (tecla C)" },
  ].filter(Boolean);

  return (
    <Cartao titulo={titulo}>
      <TextoSaida>{texto}</TextoSaida>
      <GrupoBotoes cheio itens={botoes} />
      <BarraPontuacao aoPontuar={aoPontuar} />
    </Cartao>
  );
}

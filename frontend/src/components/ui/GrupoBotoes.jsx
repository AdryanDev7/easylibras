// Linha de botões secundários, usada no cabeçalho dos cartões.
// `itens`: [{ rotulo, aoClicar, dica }]
import Botao from "./Botao.jsx";

export default function GrupoBotoes({ itens }) {
  return (
    <div className="grupo-botoes">
      {itens.map(({ rotulo, aoClicar, dica }) => (
        <Botao key={rotulo} variante="secundario" onClick={aoClicar} title={dica}>{rotulo}</Botao>
      ))}
    </div>
  );
}

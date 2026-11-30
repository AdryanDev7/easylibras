// Linha de botões de ação (agem ao apertar; `repetir` repete ao segurar).
// `itens`: [{ rotulo, aoClicar, dica, repetir }]
import BotaoRapido from "./BotaoRapido.jsx";

export default function GrupoBotoes({ itens, cheio = false }) {
  return (
    <div className={`grupo-botoes${cheio ? " grupo-botoes--cheio" : ""}`}>
      {itens.map(({ rotulo, aoClicar, dica, repetir }) => (
        <BotaoRapido
          key={rotulo}
          variante="secundario"
          className="botao--acao"
          aoAcionar={aoClicar}
          repetir={repetir}
          title={dica}
        >
          {rotulo}
        </BotaoRapido>
      ))}
    </div>
  );
}

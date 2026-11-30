import { PONTUACAO } from "../../lib/texto.js";
import BotaoRapido from "./BotaoRapido.jsx";

export default function BarraPontuacao({ aoPontuar }) {
  return (
    <div className="pontuacao" role="group" aria-label="Pontuação">
      {PONTUACAO.map(({ sinal, nome }) => (
        <BotaoRapido
          key={sinal}
          variante="secundario"
          className="botao--ponto"
          aoAcionar={() => aoPontuar(sinal)}
          title={`${nome} (tecla ${sinal})`}
          aria-label={nome}
        >
          {sinal}
        </BotaoRapido>
      ))}
    </div>
  );
}

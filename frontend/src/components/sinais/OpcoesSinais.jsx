import Botao from "../ui/Botao.jsx";
import CaixaOpcao from "../ui/CaixaOpcao.jsx";
import Cartao from "../ui/Cartao.jsx";

const OPCOES = [
  { chave: "automatico", rotulo: "Corte automático", ajuda: "(abaixar as mãos encerra o sinal)" },
  { chave: "referencias", rotulo: "Mostrar pontos do rosto e do corpo" },
  { chave: "falar", rotulo: "Falar o resultado em voz alta" },
];

export default function OpcoesSinais({ opcoes, aoMudar, gravandoManual, aoAlternarGravacao }) {
  return (
    <Cartao titulo="Opções" className="cartao--opcoes">
      <div className="opcoes">
        {OPCOES.map(({ chave, rotulo, ajuda }) => (
          <CaixaOpcao
            key={chave}
            rotulo={rotulo}
            ajuda={ajuda}
            marcada={opcoes[chave]}
            aoMudar={(valor) => aoMudar(chave, valor)}
          />
        ))}
      </div>
      {!opcoes.automatico && (
        <Botao largo gravando={gravandoManual} onClick={aoAlternarGravacao}>
          {gravandoManual ? "Parar e reconhecer" : "Começar gravação"}
        </Botao>
      )}
    </Cartao>
  );
}
// Cartão do resultado (letra ou sinal). É o mesmo nas duas abas; `selo`
// é o indicador de fase que aparece ao lado do título.
import Cartao from "./Cartao.jsx";
import Resultado from "./Resultado.jsx";

export default function CartaoResultado({ titulo, selo, ...resultado }) {
  return (
    <Cartao titulo={titulo} acoes={selo}>
      <Resultado {...resultado} />
    </Cartao>
  );
}
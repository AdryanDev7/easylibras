import { useCallback, useEffect, useRef } from "react";
import { useLatest } from "../../hooks/useLatest.js";
import Botao from "./Botao.jsx";

const ATRASO_INICIAL = 380; // ms segurando até começar a repetir
const INTERVALO_INICIAL = 90; // ms entre repetições (vai acelerando)
const INTERVALO_MINIMO = 35;

// Botão que age no instante em que é apertado (sem esperar soltar) e, com
// `repetir`, continua agindo enquanto estiver pressionado, como a tecla
// Backspace. Não rouba o foco, então os atalhos de teclado seguem valendo.
export default function BotaoRapido({ aoAcionar, repetir = false, ...resto }) {
  const acao = useLatest(aoAcionar);
  const temporizador = useRef(null);

  const parar = useCallback(() => {
    clearTimeout(temporizador.current);
    temporizador.current = null;
  }, []);

  const agendar = useCallback(
    (espera, proximo) => {
      temporizador.current = setTimeout(() => {
        acao.current();
        agendar(proximo, Math.max(INTERVALO_MINIMO, proximo * 0.92));
      }, espera);
    },
    [acao],
  );

  useEffect(() => parar, [parar]);

  const aoApertar = (e) => {
    if (e.button !== 0) return;
    parar();
    acao.current();
    if (repetir) agendar(ATRASO_INICIAL, INTERVALO_INICIAL);
  };

  // detail 0 = clique vindo do teclado (Enter/Espaço com o botão focado).
  const aoClicar = (e) => {
    if (e.detail === 0) acao.current();
  };

  return (
    <Botao
      {...resto}
      onPointerDown={aoApertar}
      onPointerUp={parar}
      onPointerLeave={parar}
      onPointerCancel={parar}
      onMouseDown={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      onClick={aoClicar}
    />
  );
}

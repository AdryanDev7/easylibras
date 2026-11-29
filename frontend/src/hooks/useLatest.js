import { useLayoutEffect, useRef } from "react";

// Guarda o valor mais recente numa ref. Serve para callbacks que vivem fora
// do ciclo do React (laço de animação, WebSocket, teclado) lerem sempre o
// estado atual sem precisar ser recriados a cada render.
export function useLatest(valor) {
  const ref = useRef(valor);
  useLayoutEffect(() => {
    ref.current = valor;
  });
  return ref;
}

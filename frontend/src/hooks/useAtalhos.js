import { useEffect } from "react";
import { ehPontuacao } from "../lib/texto.js";
import { useLatest } from "./useLatest.js";

// Atalhos: Espaço, Backspace (segurar repete), C e as teclas de pontuação.
// Ignora quando o foco está num campo/botão.
export function useAtalhos({ aoEspaco, aoApagar, aoLimpar, aoPontuar }) {
  const acoes = useLatest({ aoEspaco, aoApagar, aoLimpar, aoPontuar });

  useEffect(() => {
    const aoPressionar = (e) => {
      if (e.target.closest?.("input, textarea, select, button")) return;
      // AltGr (usado para digitar "?" em alguns teclados) chega como Ctrl+Alt.
      const altGr = e.getModifierState?.("AltGraph");
      if (e.metaKey || ((e.ctrlKey || e.altKey) && !altGr)) return;

      if (e.key === " ") {
        e.preventDefault();
        acoes.current.aoEspaco();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        acoes.current.aoApagar();
      } else if (e.key === "c" || e.key === "C") {
        acoes.current.aoLimpar();
      } else if (ehPontuacao(e.key)) {
        e.preventDefault();
        acoes.current.aoPontuar?.(e.key);
      }
    };
    document.addEventListener("keydown", aoPressionar);
    return () => document.removeEventListener("keydown", aoPressionar);
  }, [acoes]);
}

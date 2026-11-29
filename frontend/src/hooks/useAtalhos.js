import { useEffect } from "react";
import { useLatest } from "./useLatest.js";

// Atalhos: Espaço, Backspace e C. Ignora quando o foco está num campo/botão.
export function useAtalhos({ aoEspaco, aoApagar, aoLimpar }) {
  const acoes = useLatest({ aoEspaco, aoApagar, aoLimpar });

  useEffect(() => {
    const aoPressionar = (e) => {
      if (e.target.closest?.("input, textarea, select, button") || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === " ") {
        e.preventDefault();
        acoes.current.aoEspaco();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        acoes.current.aoApagar();
      } else if (e.key === "c" || e.key === "C") {
        acoes.current.aoLimpar();
      }
    };
    document.addEventListener("keydown", aoPressionar);
    return () => document.removeEventListener("keydown", aoPressionar);
  }, [acoes]);
}

import { useCallback, useEffect, useState } from "react";

const CHAVE = "easylibras:tema";
const PADRAO = "escuro";

function lerSalvo() {
  try {
    const salvo = window.localStorage.getItem(CHAVE);
    return salvo === "claro" || salvo === "escuro" ? salvo : PADRAO;
  } catch {
    return PADRAO; // armazenamento bloqueado (modo privado etc.)
  }
}

// Tema da página: escuro por padrão, com opção de voltar ao claro.
// A escolha fica salva no navegador e vira o atributo data-tema no <html>
// (o index.html já aplica o mesmo valor antes do React para não piscar branco).
export function useTema() {
  const [tema, setTema] = useState(lerSalvo);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    try {
      window.localStorage.setItem(CHAVE, tema);
    } catch {
      /* sem armazenamento: o tema vale só nesta sessão */
    }
  }, [tema]);

  const alternar = useCallback(() => setTema((t) => (t === "escuro" ? "claro" : "escuro")), []);
  return { tema, alternar };
}

import { useEffect, useState } from "react";
import { api } from "../services/api.js";

// Consulta /health de tempos em tempos.
// undefined = ainda não respondeu, null = API fora do ar.
export function useSaudeApi(intervaloMs = 10000) {
  const [saude, setSaude] = useState(undefined);

  useEffect(() => {
    let ativo = true;
    const verificar = async () => {
      try {
        const resposta = await api.saude();
        if (ativo) setSaude(resposta);
      } catch {
        if (ativo) setSaude(null);
      }
    };
    verificar();
    const id = setInterval(verificar, intervaloMs);
    return () => {
      ativo = false;
      clearInterval(id);
    };
  }, [intervaloMs]);

  return saude;
}

import { useEffect, useState } from "react";
import { ROTAS, ROTA_PADRAO } from "../config";

function lerRota() {
  const hash = window.location.hash.slice(1);
  return ROTAS.includes(hash) ? hash : ROTA_PADRAO;
}

// Rota pelo endereço (#alfabeto, #sinais, #sobre). Hash em vez de caminho
// porque o FastAPI serve só o index.html na raiz, sem fallback de SPA.
export function useRota() {
  const [rota, setRota] = useState(lerRota);
  useEffect(() => {
    const aoMudar = () => setRota(lerRota());
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);
  return rota;
}

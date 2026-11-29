import { useEffect, useState } from "react";
import { useLatest } from "./useLatest.js";

// Carrega uma lista da API (letras ou sinais conhecidos). Busca de novo
// quando `recarregarQuando` muda (ex.: o modelo passou a estar carregado).
export function useListaApi(carregar, recarregarQuando) {
  const [estado, setEstado] = useState({ itens: [], carregando: true, erro: false });
  const carregarRef = useLatest(carregar);

  useEffect(() => {
    let ativo = true;
    carregarRef
      .current()
      .then((itens) => ativo && setEstado({ itens, carregando: false, erro: false }))
      .catch(() => ativo && setEstado({ itens: [], carregando: false, erro: true }));
    return () => {
      ativo = false;
    };
  }, [recarregarQuando, carregarRef]);

  return estado;
}

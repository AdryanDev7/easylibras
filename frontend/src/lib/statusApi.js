// Texto e cor do indicador de status no canto do cabeçalho.
// saude: undefined = ainda não checou, null = API fora do ar.
export function descreverStatus({ saude, rota, conexaoAberta }) {
  if (saude === undefined) return { nivel: "alerta", texto: "Conectando…" };
  if (saude === null) return { nivel: "erro", texto: "API fora do ar" };

  const modelos = [];
  if (saude.modelo_carregado) modelos.push("alfabeto");
  if (saude.sinais_carregados) modelos.push("sinais");
  if (!modelos.length) return { nivel: "alerta", texto: "API no ar, sem modelos treinados" };

  if (rota === "alfabeto" && !conexaoAberta) return { nivel: "alerta", texto: "Conectando…" };
  return { nivel: "ok", texto: `Modelos: ${modelos.join(" e ")}` };
}

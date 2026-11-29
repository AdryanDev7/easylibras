// Formato que a API espera (backend_api/schemas.py: QuadroIn)
export function quadroParaApi(quadro) {
  const maos = {};
  for (const [lado, pontos] of Object.entries(quadro.maos)) {
    maos[lado] = pontos.map((p) => [p.x, p.y, p.z ?? 0]);
  }
  return {
    ts_ms: quadro.ts,
    maos,
    pose: quadro.pose ? quadro.pose.map((p) => [p.x, p.y, p.z ?? 0]) : null,
  };
}

export function pontosParaApi(pontos) {
  return pontos.map((p) => [p.x, p.y, p.z ?? 0]);
}

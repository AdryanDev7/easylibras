// =====================================================================
// Desenho por cima da imagem da câmera: mãos, ombros e pontos do rosto.
// =====================================================================

const CONEXOES_MAO = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

export const CORES = {
  maoPrincipal: "#34c27a",
  maoSecundaria: "#7aa2f7",
  maoInativa: "#9aa1ad",
  referencia: "#f5b84a",
  linhaRepouso: "rgba(255, 255, 255, 0.35)",
};

export function desenharMao(ctx, pontos, cor) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.lineWidth = Math.max(2, w / 360);
  ctx.strokeStyle = cor;
  ctx.lineCap = "round";
  for (const [a, b] of CONEXOES_MAO) {
    ctx.beginPath();
    ctx.moveTo(pontos[a].x * w, pontos[a].y * h);
    ctx.lineTo(pontos[b].x * w, pontos[b].y * h);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffffff";
  const raio = Math.max(2.5, w / 320);
  for (const p of pontos) {
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, raio, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Pontos de referência (olho, bochecha, peito...) já em pixels.
export function desenharReferencias(ctx, referencias) {
  ctx.font = `500 ${Math.max(11, ctx.canvas.width / 110)}px Inter, "Segoe UI", sans-serif`;
  for (const [nome, [x, y]] of Object.entries(referencias)) {
    ctx.fillStyle = CORES.referencia;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(3, ctx.canvas.width / 300), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(15, 17, 21, 0.75)";
    const largura = ctx.measureText(nome).width;
    ctx.fillRect(x + 6, y - 18, largura + 8, 16);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(nome, x + 10, y - 6);
  }
}

export function desenharOmbros(ctx, ombroE, ombroD) {
  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ombroE[0], ombroE[1]);
  ctx.lineTo(ombroD[0], ombroD[1]);
  ctx.stroke();
}

export function desenharLinhaRepouso(ctx, y) {
  ctx.save();
  ctx.strokeStyle = CORES.linhaRepouso;
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(ctx.canvas.width, y);
  ctx.stroke();
  ctx.restore();
}

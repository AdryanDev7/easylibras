// Chamadas HTTP para a API (backend_api/app.py). Os endereços são relativos:
// em produção a página é servida pela própria API, e em desenvolvimento o
// Vite repassa as rotas (ver vite.config.js).
import { quadroParaApi } from "../lib/quadros.js";

export class ErroApi extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.name = "ErroApi";
    this.status = status;
  }
}

async function pedir(caminho, opcoes = {}) {
  const resposta = await fetch(caminho, {
    headers: { "Content-Type": "application/json" },
    ...opcoes,
  });
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    const detalhe = typeof corpo.detail === "string" ? corpo.detail : null;
    throw new ErroApi(detalhe || `Erro ${resposta.status}`, resposta.status);
  }
  return corpo;
}

export const api = {
  saude: () => pedir("/health"),
  letras: () => pedir("/labels").then((r) => r.letras),
  sinais: () => pedir("/sinais/labels").then((r) => r.sinais),
  preverSinal: (quadros, largura, altura) =>
    pedir("/sinais/predict", {
      method: "POST",
      body: JSON.stringify({ quadros: quadros.map(quadroParaApi), img_w: largura, img_h: altura }),
    }),
};

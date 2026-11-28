// =====================================================================
// Comunicação com a API (backend_api/app.py). A página é servida pela
// própria API, então todos os endereços são relativos.
// =====================================================================

async function pedir(caminho, opcoes = {}) {
  const resposta = await fetch(caminho, {
    headers: { "Content-Type": "application/json" },
    ...opcoes,
  });
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    const erro = new Error(corpo.detail || `Erro ${resposta.status}`);
    erro.status = resposta.status;
    throw erro;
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
      body: JSON.stringify({ quadros, img_w: largura, img_h: altura }),
    }),
};

// ---------------------------------------------------------------------
// WebSocket do alfabeto: manda os pontos da mão a cada frame e recebe a
// letra. Só manda o próximo frame depois de receber a resposta.
// ---------------------------------------------------------------------
export class ConexaoAlfabeto {
  constructor({ aoReceber, aoMudarEstado }) {
    this.aoReceber = aoReceber;
    this.aoMudarEstado = aoMudarEstado;
    this.ws = null;
    this.esperando = false;
    this.enviadoEm = 0;
    this.ativa = false;
  }

  abrir() {
    this.ativa = true;
    const protocolo = location.protocol === "https:" ? "wss" : "ws";
    this.ws = new WebSocket(`${protocolo}://${location.host}/ws`);
    this.ws.onopen = () => { this.esperando = false; this.aoMudarEstado("aberta"); };
    this.ws.onclose = () => {
      this.esperando = false;
      this.aoMudarEstado("fechada");
      if (this.ativa) setTimeout(() => this.abrir(), 2000);
    };
    this.ws.onmessage = (evento) => {
      this.esperando = false;
      this.aoReceber(JSON.parse(evento.data));
    };
  }

  fechar() {
    this.ativa = false;
    if (this.ws) this.ws.close();
  }

  enviar(dados) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const agora = performance.now();
    if (this.esperando && agora - this.enviadoEm > 1000) this.esperando = false; // resposta perdida
    if (this.esperando) return;
    this.esperando = true;
    this.enviadoEm = agora;
    this.ws.send(JSON.stringify(dados));
  }
}

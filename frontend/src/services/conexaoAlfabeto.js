// WebSocket do alfabeto: manda os pontos da mão a cada frame e recebe a
// letra. Só manda o próximo frame depois de receber a resposta.
const TEMPO_RESPOSTA_PERDIDA_MS = 1000;
const TEMPO_RECONEXAO_MS = 2000;

export class ConexaoAlfabeto {
  constructor({ aoReceber, aoMudarEstado }) {
    this.aoReceber = aoReceber;
    this.aoMudarEstado = aoMudarEstado;
    this.ws = null;
    this.esperando = false;
    this.enviadoEm = 0;
    this.ativa = false;
    this.temporizador = null;
  }

  abrir() {
    this.ativa = true;
    const protocolo = location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${protocolo}://${location.host}/ws`);
    this.ws = ws;
    ws.onopen = () => {
      this.esperando = false;
      this.aoMudarEstado("aberta");
    };
    ws.onclose = () => {
      this.esperando = false;
      this.aoMudarEstado("fechada");
      if (this.ativa) this.temporizador = setTimeout(() => this.abrir(), TEMPO_RECONEXAO_MS);
    };
    ws.onmessage = (evento) => {
      this.esperando = false;
      this.aoReceber(JSON.parse(evento.data));
    };
  }

  fechar() {
    this.ativa = false;
    clearTimeout(this.temporizador);
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.onmessage = null;
      this.ws.close();
      this.ws = null;
    }
  }

  enviar(dados) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const agora = performance.now();
    if (this.esperando && agora - this.enviadoEm > TEMPO_RESPOSTA_PERDIDA_MS) this.esperando = false;
    if (this.esperando) return;
    this.esperando = true;
    this.enviadoEm = agora;
    this.ws.send(JSON.stringify(dados));
  }
}

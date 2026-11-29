// Suavização do alfabeto (igual à de core_ai/realtime.py): uma letra só
// entra no texto depois de ficar estável por alguns frames.
import { ALFABETO } from "../config";

export class Suavizador {
  constructor(config = ALFABETO) {
    this.config = config;
    this.reiniciar();
  }

  reiniciar() {
    this.historico = [];
    this.estaveis = 0;
    this.ultimaEscrita = null;
  }

  // Permite que a mesma letra seja escrita de novo (após espaço/apagar/limpar).
  liberarUltima() {
    this.ultimaEscrita = null;
  }

  // Registra a leitura de um frame. Devolve a letra a escrever, ou null.
  registrar(letra, confianca) {
    const { confMinima, janela, framesParaConfirmar } = this.config;

    this.historico.push(confianca >= confMinima ? letra : null);
    if (this.historico.length > janela) this.historico.shift();

    const votos = this.historico.filter(Boolean);
    if (!votos.length) return null;

    const contagem = {};
    for (const v of votos) contagem[v] = (contagem[v] || 0) + 1;
    const [vencedora, n] = Object.entries(contagem).sort((a, b) => b[1] - a[1])[0];

    this.estaveis = n >= janela / 2 && vencedora === letra ? this.estaveis + 1 : 0;
    if (this.estaveis >= framesParaConfirmar && vencedora !== this.ultimaEscrita) {
      this.ultimaEscrita = vencedora;
      this.estaveis = 0;
      return vencedora;
    }
    return null;
  }
}

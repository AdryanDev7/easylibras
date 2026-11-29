// Corte automático do sinal: mesma regra do Segmentador de core_ai/sinais.py.
// Começa quando alguma mão fica acima da linha de repouso por alguns frames;
// termina quando as mãos ficam abaixo dela (ou somem).
import { SINAIS } from "../config";

const PONTAS = [0, 8, 12]; // pulso, ponta do indicador, ponta do médio

export class Segmentador {
  constructor(config = SINAIS) {
    this.config = config;
    this.reiniciar();
  }

  reiniciar() {
    this.gravando = false;
    this.buffer = [];
    this.ativos = 0;
    this.inativos = 0;
  }

  maoAtiva(quadro, referencial) {
    for (const pontos of Object.values(quadro.maos)) {
      const yMin = Math.min(...PONTAS.map((i) => referencial.yCorpo(pontos[i].y * quadro.altura)));
      if (yMin < this.config.linhaRepouso) return true;
    }
    return false;
  }

  // Devolve a lista de quadros quando um sinal termina; senão null.
  atualizar(quadro, referencial) {
    const { framesInicio, framesFim, minFrames, maxFrames } = this.config;
    const ativo = this.maoAtiva(quadro, referencial);

    if (!this.gravando) {
      this.ativos = ativo ? this.ativos + 1 : 0;
      this.buffer = [...this.buffer, quadro].slice(-framesInicio);
      if (this.ativos >= framesInicio) {
        this.gravando = true;
        this.inativos = 0;
      }
      return null;
    }

    this.buffer.push(quadro);
    this.inativos = ativo ? 0 : this.inativos + 1;
    const acabou = this.inativos >= framesFim || this.buffer.length >= maxFrames;
    if (!acabou) return null;

    const sinal = this.inativos ? this.buffer.slice(0, this.buffer.length - this.inativos) : this.buffer;
    this.reiniciar();
    return sinal.length >= minFrames ? sinal : null;
  }
}

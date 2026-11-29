// Referencial do corpo: origem no meio dos ombros, unidade = largura dos
// ombros (mesma ideia de core_ai/features_sinais.py).

// Índices da pose do MediaPipe (iguais a core_ai/corpo_tracker.py)
const NARIZ = 0, OLHO_E = 2, OLHO_D = 5, ORELHA_D = 8, BOCA_E = 9, BOCA_D = 10, OMBRO_E = 11, OMBRO_D = 12;

const meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const somar = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1]];

export class Referencial {
  constructor({ origem, escala, ombroE = null, ombroD = null, pontos = {} }) {
    this.origem = origem;
    this.escala = escala;
    this.ombroE = ombroE;
    this.ombroD = ombroD;
    this.pontos = pontos;
  }

  static daPose(pose, largura, altura) {
    const p = (i) => [pose[i].x * largura, pose[i].y * altura];
    const ombroE = p(OMBRO_E);
    const ombroD = p(OMBRO_D);
    const origem = meio(ombroE, ombroD);
    const escala = Math.max(Math.hypot(ombroE[0] - ombroD[0], ombroE[1] - ombroD[1]), 1);

    const olhos = meio(p(OLHO_E), p(OLHO_D));
    const boca = meio(p(BOCA_E), p(BOCA_D));
    const acima = [olhos[0] - boca[0], olhos[1] - boca[1]];

    return new Referencial({
      origem,
      escala,
      ombroE,
      ombroD,
      pontos: {
        olho: olhos,
        nariz: p(NARIZ),
        boca,
        bochecha: meio(p(BOCA_D), p(ORELHA_D)),
        queixo: somar(boca, acima, -0.9),
        testa: somar(olhos, acima, 0.9),
        orelha: p(ORELHA_D),
        peito: [origem[0], origem[1] + 0.45 * escala],
      },
    });
  }

  // Usado enquanto a pose ainda não foi detectada.
  static padrao(largura, altura) {
    return new Referencial({ origem: [largura / 2, altura * 0.85], escala: largura * 0.35 });
  }

  get temOmbros() {
    return this.ombroE !== null && this.ombroD !== null;
  }

  // y no referencial do corpo (positivo = abaixo dos ombros)
  yCorpo(yPixel) {
    return (yPixel - this.origem[1]) / this.escala;
  }
}

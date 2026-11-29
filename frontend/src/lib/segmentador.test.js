import { describe, expect, it } from "vitest";
import { Referencial } from "./referencial.js";
import { Segmentador } from "./segmentador.js";

const LARGURA = 1000;
const ALTURA = 1000;
// origem em y=300, escala 200 -> linha de repouso em y = 300 + 0.9*200 = 480 px
const referencial = new Referencial({ origem: [500, 300], escala: 200 });

// Uma mão com os 21 pontos na mesma altura (y em 0..1).
const quadro = (y, id = 0) => ({
  ts: id,
  largura: LARGURA,
  altura: ALTURA,
  pose: null,
  maos: y === null ? {} : { Right: Array.from({ length: 21 }, () => ({ x: 0.5, y })) },
});
const ALTA = 0.3;   // acima da linha de repouso: mão ativa
const BAIXA = 0.8;  // abaixo da linha: repouso

function rodar(segmentador, quadros) {
  const saidas = [];
  quadros.forEach((q) => {
    const r = segmentador.atualizar(q, referencial);
    if (r) saidas.push(r);
  });
  return saidas;
}

describe("Segmentador", () => {
  it("corta um sinal quando as mãos voltam ao repouso", () => {
    const quadros = [
      ...Array.from({ length: 12 }, (_, i) => quadro(ALTA, i)),
      ...Array.from({ length: 8 }, (_, i) => quadro(BAIXA, 100 + i)),
    ];
    const sinais = rodar(new Segmentador(), quadros);
    expect(sinais).toHaveLength(1);
    // só quadros com a mão ativa: os de repouso do final são descartados
    expect(sinais[0].every((q) => q.maos.Right[0].y === ALTA)).toBe(true);
    expect(sinais[0].length).toBeGreaterThanOrEqual(6);
  });

  it("ignora movimentos curtos demais", () => {
    const quadros = [
      ...Array.from({ length: 4 }, (_, i) => quadro(ALTA, i)),
      ...Array.from({ length: 8 }, (_, i) => quadro(BAIXA, 100 + i)),
    ];
    expect(rodar(new Segmentador(), quadros)).toHaveLength(0);
  });

  it("não grava com as mãos em repouso ou fora da imagem", () => {
    const quadros = [...Array.from({ length: 20 }, (_, i) => quadro(BAIXA, i)), ...Array.from({ length: 5 }, (_, i) => quadro(null, 50 + i))];
    const seg = new Segmentador();
    expect(rodar(seg, quadros)).toHaveLength(0);
    expect(seg.gravando).toBe(false);
  });

  it("encerra sozinho ao passar do máximo de quadros", () => {
    const seg = new Segmentador();
    const sinais = rodar(seg, Array.from({ length: 200 }, (_, i) => quadro(ALTA, i)));
    expect(sinais.length).toBeGreaterThanOrEqual(1);
    expect(sinais[0].length).toBeLessThanOrEqual(150);
  });
});

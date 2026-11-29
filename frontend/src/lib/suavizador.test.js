import { describe, expect, it } from "vitest";
import { Suavizador } from "./suavizador.js";

const config = { confMinima: 0.65, janela: 8, framesParaConfirmar: 6, segundosParaEspaco: 1.2 };

function alimentar(suavizador, letra, confianca, vezes) {
  const escritas = [];
  for (let i = 0; i < vezes; i++) {
    const r = suavizador.registrar(letra, confianca);
    if (r) escritas.push(r);
  }
  return escritas;
}

describe("Suavizador", () => {
  it("só escreve a letra depois de ficar estável", () => {
    const s = new Suavizador(config);
    expect(alimentar(s, "A", 0.9, 5)).toEqual([]);
    expect(alimentar(s, "A", 0.9, 10)).toEqual(["A"]);
  });

  it("não repete a mesma letra enquanto ela continua na tela", () => {
    const s = new Suavizador(config);
    expect(alimentar(s, "B", 0.9, 40)).toEqual(["B"]);
  });

  it("escreve de novo depois de liberar a última letra", () => {
    const s = new Suavizador(config);
    alimentar(s, "B", 0.9, 20);
    s.liberarUltima();
    expect(alimentar(s, "B", 0.9, 20)).toEqual(["B"]);
  });

  it("ignora leituras abaixo da confiança mínima", () => {
    const s = new Suavizador(config);
    expect(alimentar(s, "C", 0.4, 30)).toEqual([]);
  });

  it("reiniciar zera o histórico", () => {
    const s = new Suavizador(config);
    alimentar(s, "D", 0.9, 5);
    s.reiniciar();
    expect(alimentar(s, "D", 0.9, 5)).toEqual([]);
  });
});

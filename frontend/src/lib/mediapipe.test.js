import { describe, expect, it } from "vitest";
import { organizarMaos } from "./mediapipe.js";

const mao = (nome) => Array.from({ length: 21 }, () => ({ x: 0, y: 0, nome }));
const resultado = (...maos) => ({
  landmarks: maos.map((m) => mao(m.id)),
  handedness: maos.map((m) => [{ categoryName: m.lado, score: m.score }]),
});

describe("organizarMaos", () => {
  it("separa direita e esquerda", () => {
    const r = organizarMaos(resultado({ id: "d", lado: "Right", score: 0.9 }, { id: "e", lado: "Left", score: 0.8 }));
    expect(r.Right[0].nome).toBe("d");
    expect(r.Left[0].nome).toBe("e");
  });

  it("quando as duas vêm como Right, a de maior score fica com o rótulo", () => {
    const r = organizarMaos(resultado({ id: "fraca", lado: "Right", score: 0.6 }, { id: "forte", lado: "Right", score: 0.95 }));
    expect(r.Right[0].nome).toBe("forte");
    expect(r.Left[0].nome).toBe("fraca");
  });

  it("sem mãos devolve objeto vazio", () => {
    expect(organizarMaos({ landmarks: [] })).toEqual({});
  });
});

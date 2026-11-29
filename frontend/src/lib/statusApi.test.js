import { describe, expect, it } from "vitest";
import { descreverStatus } from "./statusApi.js";

const saude = { modelo_carregado: true, sinais_carregados: true };

describe("descreverStatus", () => {
  it("mostra conectando antes da primeira resposta", () => {
    expect(descreverStatus({ saude: undefined, rota: "alfabeto", conexaoAberta: false }).texto).toBe("Conectando…");
  });

  it("avisa quando a API está fora do ar", () => {
    expect(descreverStatus({ saude: null, rota: "sobre", conexaoAberta: false })).toEqual({
      nivel: "erro",
      texto: "API fora do ar",
    });
  });

  it("avisa quando não há modelos treinados", () => {
    const r = descreverStatus({ saude: { modelo_carregado: false, sinais_carregados: false }, rota: "sinais", conexaoAberta: false });
    expect(r.nivel).toBe("alerta");
  });

  it("no alfabeto espera a WebSocket abrir", () => {
    expect(descreverStatus({ saude, rota: "alfabeto", conexaoAberta: false }).texto).toBe("Conectando…");
    expect(descreverStatus({ saude, rota: "alfabeto", conexaoAberta: true })).toEqual({
      nivel: "ok",
      texto: "Modelos: alfabeto e sinais",
    });
  });

  it("na aba de sinais não depende da WebSocket", () => {
    expect(descreverStatus({ saude, rota: "sinais", conexaoAberta: false }).nivel).toBe("ok");
  });
});

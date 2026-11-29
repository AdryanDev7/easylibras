import { describe, expect, it } from "vitest";
import { nomeDoSinal } from "./sinais.js";

describe("nomeDoSinal", () => {
  it("usa o nome com acento quando cadastrado", () => {
    expect(nomeDoSinal("OCULOS")).toBe("Óculos");
  });
  it("formata sinais novos automaticamente", () => {
    expect(nomeDoSinal("BOA_NOITE")).toBe("Boa noite");
  });
  it("aceita vazio", () => {
    expect(nomeDoSinal(null)).toBe("");
  });
});

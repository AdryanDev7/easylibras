// @vitest-environment jsdom
// Teste de integração: monta o App inteiro com a câmera, o MediaPipe, o
// WebSocket e o fetch simulados, e confere o caminho completo de cada aba.
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const roteiro = vi.hoisted(() => ({ quadro: () => ({}), negarCamera: false, camerasIniciadas: 0 }));

vi.mock("./lib/mediapipe.js", () => ({
  carregarDetectorMaos: async () => ({}),
  carregarDetectorPose: async () => ({}),
  organizarMaos: () => ({}),
}));

vi.mock("./lib/visao.js", () => ({
  Visao: class {
    constructor() {
      this.ctx = new Proxy({ canvas: { width: 1000, height: 1000 } }, { get: (alvo, k) => (k in alvo ? alvo[k] : () => {}) });
      this.detectorPose = null;
    }
    async iniciarCamera() {
      if (roteiro.negarCamera) throw Object.assign(new Error("negado"), { name: "NotAllowedError" });
      roteiro.camerasIniciadas += 1;
    }
    parar() {}
    get pronta() { return true; }
    processar(comPose) { return roteiro.quadro(comPose); }
  },
}));

import App from "./App.jsx";

const maoEm = (y) => Array.from({ length: 21 }, () => ({ x: 0.5, y, z: 0 }));
const poseFalsa = () => {
  const pose = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.4, z: 0 }));
  pose[11] = { x: 0.4, y: 0.5, z: 0 };
  pose[12] = { x: 0.6, y: 0.5, z: 0 };
  return pose;
};
const quadroBase = (extra) => ({ ts: 0, largura: 1000, altura: 1000, maos: {}, pose: null, ...extra });

const enviados = [];
class FalsoWebSocket {
  static OPEN = 1;
  constructor() {
    this.readyState = 0;
    setTimeout(() => { this.readyState = 1; this.onopen?.(); }, 0);
  }
  send(dados) {
    enviados.push(JSON.parse(dados));
    queueMicrotask(() => this.onmessage?.({ data: JSON.stringify({ letra: "A", confianca: 0.95 }) }));
  }
  close() { this.readyState = 3; }
}

let chamadasFetch;
beforeEach(() => {
  enviados.length = 0;
  roteiro.negarCamera = false;
  roteiro.camerasIniciadas = 0;
  roteiro.quadro = () => quadroBase();
  chamadasFetch = [];
  globalThis.WebSocket = FalsoWebSocket;
  globalThis.fetch = vi.fn(async (url, opcoes = {}) => {
    chamadasFetch.push({ url, opcoes });
    const corpos = {
      "/health": { modelo_carregado: true, sinais_carregados: true },
      "/labels": { letras: ["A", "B"] },
      "/sinais/labels": { sinais: ["OCULOS"] },
      "/sinais/predict": { sinal: "OCULOS", confianca: 0.9 },
    };
    return { ok: true, status: 200, json: async () => corpos[url] };
  });
});
afterEach(cleanup);

const abrir = (hash) => {
  window.location.hash = hash;
  return render(<StrictMode><App /></StrictMode>);
};

describe("App", () => {
  it("Alfabeto: envia a mão pela WebSocket e escreve a letra estável", async () => {
    roteiro.quadro = () => quadroBase({ maos: { Right: maoEm(0.5) } });
    const { container } = abrir("#alfabeto");

    await waitFor(() => expect(container.querySelector(".texto-saida").textContent).toBe("A"), { timeout: 4000 });
    expect(enviados[0].lado).toBe("Right");
    expect(enviados[0].landmarks).toHaveLength(21);
    expect(screen.getByText("Letras que o modelo conhece")).toBeTruthy();
  });

  it("Alfabeto: botão Limpar apaga o texto", async () => {
    roteiro.quadro = () => quadroBase({ maos: { Right: maoEm(0.5) } });
    const { container } = abrir("#alfabeto");
    await waitFor(() => expect(container.querySelector(".texto-saida").textContent).toBe("A"), { timeout: 4000 });
    fireEvent.click(screen.getByText("Limpar"));
    expect(container.querySelector(".texto-saida").textContent).toBe("");
  });

  it("Sinais: corta o sinal, manda para a API e mostra o resultado", async () => {
    let n = 0;
    roteiro.quadro = (comPose) => {
      n += 1;
      const ativo = n <= 14;
      return quadroBase({ ts: n, maos: { Right: maoEm(ativo ? 0.2 : 0.9) }, pose: comPose ? poseFalsa() : null });
    };
    abrir("#sinais");

    await waitFor(() => expect(chamadasFetch.some((c) => c.url === "/sinais/predict")).toBe(true), { timeout: 4000 });
    const chamada = chamadasFetch.find((c) => c.url === "/sinais/predict");
    const corpo = JSON.parse(chamada.opcoes.body);
    expect(chamada.opcoes.method).toBe("POST");
    expect(corpo.quadros.length).toBeGreaterThanOrEqual(6);
    expect(corpo.quadros[0]).toHaveProperty("ts_ms");
    expect(corpo.quadros[0].maos.Right).toHaveLength(21);
    expect(corpo.img_w).toBe(1000);

    // aparece no cartão do resultado, na frase e na lista de cadastrados
    await waitFor(() => expect(screen.getAllByText("Óculos").length).toBeGreaterThanOrEqual(3));
    expect(screen.getByText("Confiança: 90%")).toBeTruthy();
  });

  it("Sinais: desligar o corte automático mostra o botão de gravar", async () => {
    abrir("#sinais");
    expect(screen.queryByText("Começar gravação")).toBeNull();
    fireEvent.click(screen.getByLabelText(/Corte automático/));
    expect(screen.getByText("Começar gravação")).toBeTruthy();
    fireEvent.click(screen.getByText("Começar gravação"));
    expect(screen.getByText("Parar e reconhecer")).toBeTruthy();
  });

  it("Alfabeto: pontuação cola na última letra e Apagar remove", async () => {
    roteiro.quadro = () => quadroBase({ maos: { Right: maoEm(0.5) } });
    const { container } = abrir("#alfabeto");
    await waitFor(() => expect(container.querySelector(".texto-saida").textContent).toBe("A"), { timeout: 4000 });
    fireEvent.click(screen.getByLabelText("Ponto final"));
    expect(container.querySelector(".texto-saida").textContent).toBe("A.");
    fireEvent.click(screen.getByText("Apagar"));
    expect(container.querySelector(".texto-saida").textContent).toBe("A");
  });

  it("Sinais: a pontuação entra sem espaço antes", async () => {
    let n = 0;
    roteiro.quadro = (comPose) => {
      n += 1;
      return quadroBase({ ts: n, maos: { Right: maoEm(n <= 14 ? 0.2 : 0.9) }, pose: comPose ? poseFalsa() : null });
    };
    const { container } = abrir("#sinais");
    await waitFor(() => expect(container.querySelector(".texto-saida").textContent).toBe("Óculos"), { timeout: 4000 });
    fireEvent.click(screen.getByLabelText("Interrogação"));
    expect(container.querySelector(".texto-saida").textContent).toBe("Óculos?");
  });

  it("Sobre: não liga a câmera", async () => {
    abrir("#sobre");
    expect(screen.getByText(/Tradução de Libras em tempo real/)).toBeTruthy();
    expect(screen.getByText("Adryan Lima")).toBeTruthy();
    await new Promise((r) => setTimeout(r, 50));
    expect(roteiro.camerasIniciadas).toBe(0);
  });

  it("câmera negada: mostra o aviso e deixa tentar de novo", async () => {
    roteiro.negarCamera = true;
    abrir("#alfabeto");
    expect(await screen.findByText("Permissão de câmera negada")).toBeTruthy();

    roteiro.negarCamera = false;
    fireEvent.click(screen.getByText("Tentar de novo"));
    await waitFor(() => expect(screen.queryByText("Permissão de câmera negada")).toBeNull());
  });
});

// =====================================================================
// Modo ALFABETO: a mão dominante vai pela WebSocket a cada frame e a
// letra volta. A suavização é a mesma de core_ai/realtime.py: uma letra
// só entra no texto depois de ficar estável por alguns frames.
// =====================================================================
import { ALFABETO, MAO_DOMINANTE } from "./config.js";
import { ConexaoAlfabeto } from "./api.js";
import { CORES, desenharMao } from "./desenho.js";

export class ModoAlfabeto {
  constructor(el, aoMudarConexao) {
    this.el = el;
    this.texto = "";
    this.historico = [];
    this.estaveis = 0;
    this.ultimaEscrita = null;
    this.ultimoVisto = performance.now();
    this.conexao = new ConexaoAlfabeto({
      aoReceber: (resposta) => this.aplicar(resposta),
      aoMudarEstado: aoMudarConexao,
    });
  }

  ativar() { this.conexao.abrir(); }
  desativar() { this.conexao.fechar(); this.zerarLeitura(); }

  // Chamado a cada frame pelo app.js
  aoQuadro(quadro, ctx) {
    const lados = Object.keys(quadro.maos);
    if (!lados.length) {
      this.semMao();
      return { selo: "Mostre a mão", estado: "inativo" };
    }

    const lado = quadro.maos[MAO_DOMINANTE] ? MAO_DOMINANTE : lados[0];
    for (const outro of lados) {
      if (outro !== lado) desenharMao(ctx, quadro.maos[outro], CORES.maoInativa);
    }
    const pontos = quadro.maos[lado];
    desenharMao(ctx, pontos, CORES.maoPrincipal);
    this.ultimoVisto = performance.now();

    this.conexao.enviar({
      landmarks: pontos.map((p) => [p.x, p.y, p.z ?? 0]),
      lado,
      img_w: quadro.largura,
      img_h: quadro.altura,
    });
    return { selo: "Mão detectada", estado: "ativo" };
  }

  aplicar(resposta) {
    if (resposta.erro) return;
    const { letra, confianca = 0 } = resposta;
    const confiavel = confianca >= ALFABETO.confMinima;

    this.el.letra.textContent = letra ?? "";
    this.el.barra.style.width = `${Math.round(confianca * 100)}%`;
    this.el.barra.classList.toggle("medidor__barra--baixa", !confiavel);
    this.el.confianca.textContent = `Confiança: ${(confianca * 100).toFixed(0)}%`;
    this.marcarLetra(letra);

    this.historico.push(confiavel ? letra : null);
    if (this.historico.length > ALFABETO.janela) this.historico.shift();

    const votos = this.historico.filter(Boolean);
    if (!votos.length) return;
    const contagem = {};
    for (const v of votos) contagem[v] = (contagem[v] || 0) + 1;
    const [vencedora, n] = Object.entries(contagem).sort((a, b) => b[1] - a[1])[0];

    this.estaveis = n >= ALFABETO.janela / 2 && vencedora === letra ? this.estaveis + 1 : 0;
    if (this.estaveis >= ALFABETO.framesParaConfirmar && vencedora !== this.ultimaEscrita) {
      this.escrever(this.texto + vencedora);
      this.ultimaEscrita = vencedora;
      this.estaveis = 0;
    }
  }

  semMao() {
    this.zerarLeitura();
    const parado = (performance.now() - this.ultimoVisto) / 1000;
    if (this.texto && !this.texto.endsWith(" ") && parado > ALFABETO.segundosParaEspaco) {
      this.escrever(this.texto + " ");
    }
  }

  zerarLeitura() {
    this.historico = [];
    this.estaveis = 0;
    this.ultimaEscrita = null;
    this.el.letra.textContent = "";
    this.el.barra.style.width = "0";
    this.el.confianca.textContent = "Mostre a mão para a câmera";
    this.marcarLetra(null);
  }

  marcarLetra(letra) {
    for (const etiqueta of this.el.lista.querySelectorAll(".etiqueta")) {
      etiqueta.classList.toggle("etiqueta--ativa", etiqueta.dataset.valor === letra);
    }
  }

  escrever(novo) {
    this.texto = novo;
    this.el.texto.textContent = novo;
  }

  espaco() { this.escrever(this.texto + " "); this.ultimaEscrita = null; }
  apagar() { this.escrever(this.texto.slice(0, -1)); this.ultimaEscrita = null; }
  limpar() { this.escrever(""); this.ultimaEscrita = null; }
}

// =====================================================================
// Modo SINAIS: duas mãos + pose ao longo do tempo.
//
// O navegador detecta os pontos e corta o sinal (quando começa e quando
// termina). A sequência inteira vai para POST /sinais/predict, que roda o
// mesmo classificador DTW do Python (core_ai/sinais.py).
// =====================================================================
import { SINAIS, nomeDoSinal } from "./config.js";
import { api } from "./api.js";
import {
  CORES, desenharLinhaRepouso, desenharMao, desenharOmbros, desenharReferencias,
} from "./desenho.js";

// Índices da pose do MediaPipe (iguais a core_ai/corpo_tracker.py)
const NARIZ = 0, OLHO_E = 2, OLHO_D = 5, ORELHA_E = 7, ORELHA_D = 8,
  BOCA_E = 9, BOCA_D = 10, OMBRO_E = 11, OMBRO_D = 12;

// ---------------------------------------------------------------------
// Referencial do corpo: origem no meio dos ombros, unidade = largura dos
// ombros (mesma ideia de core_ai/features_sinais.py).
// ---------------------------------------------------------------------
export class Referencial {
  constructor(pose, w, h) {
    const p = (i) => [pose[i].x * w, pose[i].y * h];
    const meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const soma = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1]];

    this.ombroE = p(OMBRO_E);
    this.ombroD = p(OMBRO_D);
    this.origem = meio(this.ombroE, this.ombroD);
    this.escala = Math.max(Math.hypot(this.ombroE[0] - this.ombroD[0], this.ombroE[1] - this.ombroD[1]), 1);

    const olhos = meio(p(OLHO_E), p(OLHO_D));
    const boca = meio(p(BOCA_E), p(BOCA_D));
    const acima = [olhos[0] - boca[0], olhos[1] - boca[1]];
    this.pontos = {
      olho: olhos,
      nariz: p(NARIZ),
      boca,
      bochecha: meio(p(BOCA_D), p(ORELHA_D)),
      queixo: soma(boca, acima, -0.9),
      testa: soma(olhos, acima, 0.9),
      orelha: p(ORELHA_D),
      peito: [this.origem[0], this.origem[1] + 0.45 * this.escala],
    };
  }

  static padrao(w, h) {
    const r = Object.create(Referencial.prototype);
    const largura = w * 0.35;
    r.origem = [w / 2, h * 0.85];
    r.escala = largura;
    r.ombroE = r.ombroD = null;
    r.pontos = {};
    return r;
  }

  // y no referencial do corpo (positivo = abaixo dos ombros)
  yCorpo(yPixel) { return (yPixel - this.origem[1]) / this.escala; }
}

// ---------------------------------------------------------------------
// Corte automático: mesma regra do Segmentador em Python.
// Começa quando alguma mão fica acima da linha de repouso por alguns
// frames; termina quando as mãos ficam abaixo dela (ou somem).
// ---------------------------------------------------------------------
export class Segmentador {
  constructor() { this.reiniciar(); }

  reiniciar() {
    this.gravando = false;
    this.buffer = [];
    this.ativos = 0;
    this.inativos = 0;
  }

  static ativo(quadro, ref) {
    for (const pontos of Object.values(quadro.maos)) {
      const yMin = Math.min(...[0, 8, 12].map((i) => ref.yCorpo(pontos[i].y * quadro.altura)));
      if (yMin < SINAIS.linhaRepouso) return true;
    }
    return false;
  }

  // Devolve a lista de quadros quando um sinal termina; senão null.
  atualizar(quadro, ref) {
    const ativo = Segmentador.ativo(quadro, ref);
    if (!this.gravando) {
      this.ativos = ativo ? this.ativos + 1 : 0;
      this.buffer = [...this.buffer, quadro].slice(-SINAIS.framesInicio);
      if (this.ativos >= SINAIS.framesInicio) { this.gravando = true; this.inativos = 0; }
      return null;
    }
    this.buffer.push(quadro);
    this.inativos = ativo ? 0 : this.inativos + 1;
    const acabou = this.inativos >= SINAIS.framesFim || this.buffer.length >= SINAIS.maxFrames;
    if (!acabou) return null;
    const sinal = this.inativos ? this.buffer.slice(0, this.buffer.length - this.inativos) : this.buffer;
    this.reiniciar();
    return sinal.length >= SINAIS.minFrames ? sinal : null;
  }
}

// Formato que a API espera (backend_api/schemas.py: QuadroIn)
function paraApi(quadro) {
  const maos = {};
  for (const [lado, pontos] of Object.entries(quadro.maos)) {
    maos[lado] = pontos.map((p) => [p.x, p.y, p.z ?? 0]);
  }
  return {
    ts_ms: quadro.ts,
    maos,
    pose: quadro.pose ? quadro.pose.map((p) => [p.x, p.y, p.z ?? 0]) : null,
  };
}

export class ModoSinais {
  constructor(el) {
    this.el = el;
    this.seg = new Segmentador();
    this.ref = null;
    this.automatico = true;
    this.mostrarReferencias = false;
    this.falar = false;
    this.gravandoManual = false;
    this.bufferManual = [];
    this.processando = false;
    this.palavras = [];
  }

  ativar() { this.seg.reiniciar(); }
  desativar() {
    this.seg.reiniciar();
    this.gravandoManual = false;
    this.bufferManual = [];
    this.atualizarBotaoGravar();
  }

  aoQuadro(quadro, ctx) {
    if (quadro.pose) this.ref = new Referencial(quadro.pose, quadro.largura, quadro.altura);
    const ref = this.ref || Referencial.padrao(quadro.largura, quadro.altura);

    // --- desenho ---
    desenharLinhaRepouso(ctx, ref.origem[1] + SINAIS.linhaRepouso * ref.escala);
    if (this.mostrarReferencias && quadro.pose && ref.ombroE) {
      desenharOmbros(ctx, ref.ombroE, ref.ombroD);
      desenharReferencias(ctx, ref.pontos);
    }
    if (quadro.maos.Right) desenharMao(ctx, quadro.maos.Right, CORES.maoPrincipal);
    if (quadro.maos.Left) desenharMao(ctx, quadro.maos.Left, CORES.maoSecundaria);

    // --- corte do sinal ---
    let trecho = null;
    if (this.automatico) {
      trecho = this.seg.atualizar(quadro, ref);
    } else if (this.gravandoManual) {
      this.bufferManual.push(quadro);
      if (this.bufferManual.length >= SINAIS.maxFrames) trecho = this.pararManual();
    }
    if (trecho) this.reconhecer(trecho, quadro.largura, quadro.altura);

    // --- estado para o selo da câmera ---
    const gravando = this.automatico ? this.seg.gravando : this.gravandoManual;
    if (gravando) this.mostrarFase("Gravando", "gravando");
    else if (!this.processando) this.mostrarFase("Aguardando", "");

    if (!quadro.pose) return { selo: "Corpo não detectado: mostre o rosto e os ombros", estado: "inativo" };
    if (gravando) return { selo: "Gravando sinal", estado: "gravando" };
    if (this.processando) return { selo: "Reconhecendo…", estado: "ativo" };
    return {
      selo: this.automatico ? "Faça o sinal e abaixe as mãos" : "Aperte Gravar para começar",
      estado: Object.keys(quadro.maos).length ? "ativo" : "inativo",
    };
  }

  async reconhecer(quadros, largura, altura) {
    if (this.processando) return;
    this.processando = true;
    this.mostrarFase("Reconhecendo", "processando");
    try {
      const r = await api.preverSinal(quadros.map(paraApi), largura, altura);
      this.mostrarResultado(r);
    } catch (erro) {
      this.el.sinal.textContent = "Erro";
      this.el.sinal.classList.add("resultado__principal--incerto");
      this.el.detalhe.textContent = erro.status === 503
        ? "Modelo de sinais não carregado. Rode: python -m core_ai.treinar_sinais"
        : `Falha ao reconhecer: ${erro.message}`;
    } finally {
      this.processando = false;
      this.mostrarFase("Aguardando", "");
    }
  }

  mostrarResultado(r) {
    const confianca = Math.round((r.confianca ?? 0) * 100);
    this.el.barra.style.width = r.sinal ? `${confianca}%` : "0";
    this.el.barra.classList.toggle("medidor__barra--baixa", confianca < 30);

    if (r.sinal) {
      const nome = nomeDoSinal(r.sinal);
      this.el.sinal.textContent = nome;
      this.el.sinal.classList.remove("resultado__principal--incerto");
      this.el.detalhe.textContent = `Confiança: ${confianca}%`;
      this.palavras.push(nome);
      this.atualizarFrase();
      this.falarTexto(nome);
    } else {
      this.el.sinal.textContent = "Não reconhecido";
      this.el.sinal.classList.add("resultado__principal--incerto");
      this.el.detalhe.textContent = r.mais_parecido
        ? `O mais parecido foi "${nomeDoSinal(r.mais_parecido)}", mas ficou longe demais.`
        : (r.motivo || "Tente de novo, mais devagar.");
    }
    this.marcarSinal(r.sinal);
  }

  mostrarFase(texto, tipo) {
    if (this.el.fase.textContent === texto) return;
    this.el.fase.textContent = texto;
    this.el.fase.className = tipo ? `fase fase--${tipo}` : "fase";
  }

  marcarSinal(chave) {
    for (const etiqueta of this.el.lista.querySelectorAll(".etiqueta")) {
      etiqueta.classList.toggle("etiqueta--ativa", etiqueta.dataset.valor === chave);
    }
  }

  falarTexto(texto) {
    if (!this.falar || !("speechSynthesis" in window)) return;
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = "pt-BR";
    speechSynthesis.cancel();
    speechSynthesis.speak(fala);
  }

  // --- gravação manual (corte automático desligado) ---
  alternarGravacao() {
    if (this.automatico) return;
    if (this.gravandoManual) {
      const trecho = this.pararManual();
      if (trecho && this.ultimoTamanho) this.reconhecer(trecho, this.ultimoTamanho[0], this.ultimoTamanho[1]);
    } else {
      this.gravandoManual = true;
      this.bufferManual = [];
    }
    this.atualizarBotaoGravar();
  }

  pararManual() {
    const trecho = this.bufferManual.filter((q) => Object.keys(q.maos).length);
    const ultimo = this.bufferManual[this.bufferManual.length - 1];
    if (ultimo) this.ultimoTamanho = [ultimo.largura, ultimo.altura];
    this.gravandoManual = false;
    this.bufferManual = [];
    this.atualizarBotaoGravar();
    return trecho.length >= 3 ? trecho : null;
  }

  atualizarBotaoGravar() {
    const b = this.el.botaoGravar;
    b.hidden = this.automatico;
    b.textContent = this.gravandoManual ? "Parar e reconhecer" : "Começar gravação";
    b.classList.toggle("botao--gravando", this.gravandoManual);
  }

  definirAutomatico(ligado) {
    this.automatico = ligado;
    this.seg.reiniciar();
    this.gravandoManual = false;
    this.bufferManual = [];
    this.atualizarBotaoGravar();
  }

  atualizarFrase() { this.el.frase.textContent = this.palavras.join(" "); }
  apagar() { this.palavras.pop(); this.atualizarFrase(); }
  limpar() {
    this.palavras = [];
    this.atualizarFrase();
    this.el.sinal.textContent = "";
    this.el.sinal.classList.remove("resultado__principal--incerto");
    this.el.barra.style.width = "0";
    this.el.detalhe.textContent = "Faça o sinal e abaixe as mãos para ver o resultado";
    this.marcarSinal(null);
  }
}

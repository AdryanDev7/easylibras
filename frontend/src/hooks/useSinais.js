import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SINAIS, nomeDoSinal } from "../config";
import {
  CORES, desenharLinhaRepouso, desenharMao, desenharOmbros, desenharReferencias,
} from "../lib/desenho.js";
import { falar } from "../lib/fala.js";
import { Referencial } from "../lib/referencial.js";
import { Segmentador } from "../lib/segmentador.js";
import { juntarFrase } from "../lib/texto.js";
import { api } from "../services/api.js";
import { useLatest } from "./useLatest.js";

const OPCOES_INICIAIS = { automatico: true, referencias: false, falar: false };
const MIN_QUADROS_MANUAL = 3;

// Modo SINAIS: duas mãos + pose ao longo do tempo.
//
// O navegador detecta os pontos e corta o sinal (quando começa e quando
// termina). A sequência inteira vai para POST /sinais/predict, que roda o
// mesmo classificador DTW do Python (core_ai/sinais.py).
//
// fase: "aguardando" | "gravando" | "reconhecendo"
// resultado: null | { tipo: "reconhecido" | "incerto" | "erro", ... }
export function useSinais({ ativo }) {
  const [opcoes, setOpcoes] = useState(OPCOES_INICIAIS);
  const [fase, setFase] = useState("aguardando");
  const [resultado, setResultado] = useState(null);
  const [palavras, setPalavras] = useState([]);
  const [gravandoManual, setGravandoManualEstado] = useState(false);

  const opcoesRef = useLatest(opcoes);
  const segmentador = useMemo(() => new Segmentador(), []);
  const referencialRef = useRef(null);
  const processando = useRef(false);
  const manual = useRef({ gravando: false, buffer: [], tamanho: null });

  const definirGravandoManual = useCallback((valor) => {
    manual.current.gravando = valor;
    setGravandoManualEstado(valor);
  }, []);

  const reiniciarCorte = useCallback(() => {
    segmentador.reiniciar();
    manual.current.buffer = [];
    definirGravandoManual(false);
  }, [segmentador, definirGravandoManual]);

  useEffect(() => {
    reiniciarCorte();
  }, [ativo, reiniciarCorte]);

  // ---- reconhecimento --------------------------------------------------
  const mostrarResultado = useCallback((r) => {
    const confianca = Math.round((r.confianca ?? 0) * 100);
    if (r.sinal) {
      const nome = nomeDoSinal(r.sinal);
      setResultado({ tipo: "reconhecido", sinal: r.sinal, nome, confianca });
      setPalavras((atual) => [...atual, nome]);
      if (opcoesRef.current.falar) falar(nome);
    } else {
      setResultado({
        tipo: "incerto",
        confianca,
        detalhe: r.mais_parecido
          ? `O mais parecido foi "${nomeDoSinal(r.mais_parecido)}", mas ficou longe demais.`
          : r.motivo || "Tente de novo, mais devagar.",
      });
    }
  }, [opcoesRef]);

  const reconhecer = useCallback(
    async (quadros, largura, altura) => {
      if (processando.current) return;
      processando.current = true;
      setFase("reconhecendo");
      try {
        mostrarResultado(await api.preverSinal(quadros, largura, altura));
      } catch (erro) {
        setResultado({
          tipo: "erro",
          detalhe:
            erro.status === 503
              ? "Modelo de sinais não carregado. Rode: python -m core_ai.treinar_sinais"
              : `Falha ao reconhecer: ${erro.message}`,
        });
      } finally {
        processando.current = false;
        setFase("aguardando");
      }
    },
    [mostrarResultado],
  );

  // ---- gravação manual (corte automático desligado) -----------------------
  const pararManual = useCallback(() => {
    const { buffer } = manual.current;
    const ultimo = buffer[buffer.length - 1];
    if (ultimo) manual.current.tamanho = [ultimo.largura, ultimo.altura];
    const trecho = buffer.filter((q) => Object.keys(q.maos).length);
    manual.current.buffer = [];
    definirGravandoManual(false);
    return trecho.length >= MIN_QUADROS_MANUAL ? trecho : null;
  }, [definirGravandoManual]);

  const alternarGravacao = useCallback(() => {
    if (opcoesRef.current.automatico) return;
    if (manual.current.gravando) {
      const trecho = pararManual();
      const { tamanho } = manual.current;
      if (trecho && tamanho) reconhecer(trecho, tamanho[0], tamanho[1]);
    } else {
      manual.current.buffer = [];
      definirGravandoManual(true);
    }
  }, [opcoesRef, pararManual, reconhecer, definirGravandoManual]);

  // ---- laço da câmera -------------------------------------------------
  const aoQuadro = useCallback(
    (quadro, ctx) => {
      const { automatico, referencias } = opcoesRef.current;
      if (quadro.pose) {
        referencialRef.current = Referencial.daPose(quadro.pose, quadro.largura, quadro.altura);
      }
      const referencial = referencialRef.current ?? Referencial.padrao(quadro.largura, quadro.altura);

      // desenho
      desenharLinhaRepouso(ctx, referencial.origem[1] + SINAIS.linhaRepouso * referencial.escala);
      if (referencias && quadro.pose && referencial.temOmbros) {
        desenharOmbros(ctx, referencial.ombroE, referencial.ombroD);
        desenharReferencias(ctx, referencial.pontos);
      }
      if (quadro.maos.Right) desenharMao(ctx, quadro.maos.Right, CORES.maoPrincipal);
      if (quadro.maos.Left) desenharMao(ctx, quadro.maos.Left, CORES.maoSecundaria);

      // corte do sinal
      let trecho = null;
      if (automatico) {
        trecho = segmentador.atualizar(quadro, referencial);
      } else if (manual.current.gravando) {
        manual.current.buffer.push(quadro);
        if (manual.current.buffer.length >= SINAIS.maxFrames) trecho = pararManual();
      }
      if (trecho) reconhecer(trecho, quadro.largura, quadro.altura);

      // estado da tela
      const gravando = automatico ? segmentador.gravando : manual.current.gravando;
      if (gravando) setFase("gravando");
      else if (!processando.current) setFase("aguardando");

      if (!quadro.pose) return { texto: "Corpo não detectado: mostre o rosto e os ombros", estado: "inativo" };
      if (gravando) return { texto: "Gravando sinal", estado: "gravando" };
      if (processando.current) return { texto: "Reconhecendo…", estado: "ativo" };
      return {
        texto: automatico ? "Faça o sinal e abaixe as mãos" : "Aperte Gravar para começar",
        estado: Object.keys(quadro.maos).length ? "ativo" : "inativo",
      };
    },
    [opcoesRef, segmentador, pararManual, reconhecer],
  );

  // ---- ações da interface ----------------------------------------------
  const definirOpcao = useCallback(
    (chave, valor) => {
      setOpcoes((atual) => ({ ...atual, [chave]: valor }));
      if (chave === "automatico") reiniciarCorte();
    },
    [reiniciarCorte],
  );

  const apagar = useCallback(() => setPalavras((atual) => atual.slice(0, -1)), []);
  const pontuar = useCallback((sinal) => setPalavras((atual) => (atual.length ? [...atual, sinal] : atual)), []);
  const limpar = useCallback(() => {
    setPalavras([]);
    setResultado(null);
  }, []);

  return {
    opcoes,
    definirOpcao,
    fase,
    resultado,
    frase: juntarFrase(palavras),
    gravandoManual,
    aoQuadro,
    alternarGravacao,
    apagar,
    pontuar,
    limpar,
  };
}

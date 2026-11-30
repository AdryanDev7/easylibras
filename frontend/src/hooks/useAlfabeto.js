import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ALFABETO, MAO_DOMINANTE } from "../config";
import { CORES, desenharMao } from "../lib/desenho.js";
import { pontosParaApi } from "../lib/quadros.js";
import { Suavizador } from "../lib/suavizador.js";
import { acrescentarPontuacao } from "../lib/texto.js";
import { ConexaoAlfabeto } from "../services/conexaoAlfabeto.js";
import { useLatest } from "./useLatest.js";

const LEITURA_VAZIA = { ativa: false, letra: null, confianca: 0 };

export function useAlfabeto({ ativo, aoMudarConexao }) {
  const [texto, setTexto] = useState("");
  const [leitura, setLeitura] = useState(LEITURA_VAZIA);
  const suavizador = useMemo(() => new Suavizador(), []);
  const conexaoRef = useRef(null);
  const ultimoVisto = useRef(performance.now());
  const aoMudarConexaoRef = useLatest(aoMudarConexao);
  const avisarConexao = useCallback((aberta) => aoMudarConexaoRef.current?.(aberta), [aoMudarConexaoRef]);

  const zerarLeitura = useCallback(() => {
    suavizador.reiniciar();
    setLeitura(LEITURA_VAZIA);
  }, [suavizador]);

  const aplicar = useCallback(
    (resposta) => {
      if (resposta.erro) return;
      const { letra = null, confianca = 0 } = resposta;
      setLeitura({ ativa: true, letra, confianca });
      const escrever = suavizador.registrar(letra, confianca);
      if (escrever) setTexto((atual) => atual + escrever);
    },
    [suavizador],
  );

  // A conexão só existe enquanto a aba Alfabeto está aberta.
  useEffect(() => {
    if (!ativo) return;
    const conexao = new ConexaoAlfabeto({
      aoReceber: aplicar,
      aoMudarEstado: (estado) => avisarConexao(estado === "aberta"),
    });
    conexaoRef.current = conexao;
    conexao.abrir();
    return () => {
      conexao.fechar();
      conexaoRef.current = null;
      avisarConexao(false);
      zerarLeitura();
    };
  }, [ativo, aplicar, zerarLeitura, avisarConexao]);

  // Sem mão na tela: zera a leitura e, depois de um tempo, escreve um espaço.
  const semMao = useCallback(() => {
    zerarLeitura();
    const parado = (performance.now() - ultimoVisto.current) / 1000;
    if (parado > ALFABETO.segundosParaEspaco) {
      setTexto((atual) => (atual && !atual.endsWith(" ") ? atual + " " : atual));
    }
  }, [zerarLeitura]);

  // Chamado a cada frame pelo laço da câmera.
  const aoQuadro = useCallback(
    (quadro, ctx) => {
      const lados = Object.keys(quadro.maos);
      if (!lados.length) {
        semMao();
        return { texto: "Mostre a mão", estado: "inativo" };
      }

      const pontos = quadro.maos[lados[0]];
      desenharMao(ctx, pontos, CORES.maoPrincipal);
      ultimoVisto.current = performance.now();

      conexaoRef.current?.enviar({
        landmarks: pontosParaApi(pontos),
        lado: MAO_DOMINANTE,
        img_w: quadro.largura,
        img_h: quadro.altura,
      });
      return { texto: "Mão detectada", estado: "ativo" };
    },
    [semMao],
  );

  const escrever = useCallback(
    (alterar) => {
      setTexto(alterar);
      suavizador.liberarUltima();
    },
    [suavizador],
  );

  const espaco = useCallback(() => escrever((t) => t + " "), [escrever]);
  const apagar = useCallback(() => escrever((t) => t.slice(0, -1)), [escrever]);
  const limpar = useCallback(() => escrever(""), [escrever]);
  const pontuar = useCallback((sinal) => escrever((t) => acrescentarPontuacao(t, sinal)), [escrever]);

  return { texto, leitura, aoQuadro, espaco, apagar, limpar, pontuar };
}
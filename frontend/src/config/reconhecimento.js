// Valores que precisam bater com core_ai/config.py (marcados com [Python]).

// [Python] MAO_DOMINANTE: mão que faz as letras. "Left" para canhotos.
export const MAO_DOMINANTE = "Right";

// Alfabeto: suavização igual à de core_ai/realtime.py
export const ALFABETO = {
  confMinima: 0.65,          // [Python] CONF_MINIMA
  janela: 8,                 // [Python] JANELA_SUAVIZACAO
  framesParaConfirmar: 6,    // [Python] FRAMES_PARA_CONFIRMAR
  segundosParaEspaco: 1.2,   // [Python] SEGUNDOS_PARA_ESPACO
};

// Sinais: corte automático igual ao Segmentador de core_ai/sinais.py
export const SINAIS = {
  linhaRepouso: 0.9,   // larguras de ombro abaixo dos ombros
  framesInicio: 3,
  framesFim: 8,
  minFrames: 6,
  maxFrames: 150,
};

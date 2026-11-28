// =====================================================================
// Configuração do front-end.
// Os valores marcados com [Python] precisam bater com core_ai/config.py.
// =====================================================================

// Versão do MediaPipe para navegador (carregado do CDN jsdelivr).
export const MEDIAPIPE_VERSAO = "1.0.1";
export const MEDIAPIPE_CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSAO}`;

// Modelos .task servidos pela própria API (pasta models/).
export const MODELO_MAO = "/models/hand_landmarker.task";
export const MODELO_POSE = "/models/pose_landmarker_lite.task";

// [Python] Mão que faz as letras. "Left" para canhotos.
export const MAO_DOMINANTE = "Right";

// --- Alfabeto: suavização igual à de core_ai/realtime.py ---------------
export const ALFABETO = {
  confMinima: 0.65,          // [Python] CONF_MINIMA
  janela: 8,                 // [Python] JANELA_SUAVIZACAO
  framesParaConfirmar: 6,    // [Python] FRAMES_PARA_CONFIRMAR
  segundosParaEspaco: 1.2,   // [Python] SEGUNDOS_PARA_ESPACO
};

// --- Sinais: corte automático igual ao Segmentador de core_ai/sinais.py --
export const SINAIS = {
  linhaRepouso: 0.9,   // larguras de ombro abaixo dos ombros
  framesInicio: 3,
  framesFim: 8,
  minFrames: 6,
  maxFrames: 150,
};

// Como cada sinal aparece na tela. A chave é o nome da pasta em
// dataset/sinais/. Sinal que não estiver aqui aparece com a primeira
// letra maiúscula e "_" trocado por espaço.
export const NOMES_SINAIS = {
  OCULOS: "Óculos",
  SAUDADE: "Saudade",
  TCHAU: "Tchau",
  OBRIGADO: "Obrigado",
  DESCULPA: "Desculpa",
  POR_FAVOR: "Por favor",
  BOM_DIA: "Bom dia",
  OI: "Oi",
  SIM: "Sim",
  NAO: "Não",
};

export function nomeDoSinal(chave) {
  if (!chave) return "";
  if (NOMES_SINAIS[chave]) return NOMES_SINAIS[chave];
  const texto = chave.replace(/_/g, " ").toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

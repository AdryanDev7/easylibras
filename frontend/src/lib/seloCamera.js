export const SELO_INICIAL = { texto: "Iniciando câmera…", estado: "inativo" };

// Enquanto a câmera ou os modelos carregam, o selo mostra o carregamento.
export function seloDeCarregamento({ status, pose }) {
  if (status === "carregando-mao") return { texto: "Carregando modelo da mão…", estado: "inativo" };
  if (status === "iniciando-camera") return { texto: "Iniciando câmera…", estado: "inativo" };
  if (pose === "carregando") return { texto: "Carregando modelo do corpo…", estado: "inativo" };
  return null;
}

// Carregamento dos detectores do MediaPipe. Cada um é criado uma única vez
// por página e reaproveitado (trocar de aba ou voltar do "Sobre" não
// recarrega o modelo). A biblioteca é importada sob demanda, então a
// aba "Sobre" abre sem baixar o MediaPipe.
import { DELEGADO, MEDIAPIPE_WASM, MODELO_MAO, MODELO_POSE } from "../config";

// Executa `carregar` uma única vez e devolve sempre a mesma promessa.
// Se falhar, esquece o resultado para a próxima tentativa recomeçar.
function umaVez(carregar) {
  let promessa = null;
  return () => {
    if (!promessa) {
      promessa = carregar().catch((erro) => {
        promessa = null;
        throw erro;
      });
    }
    return promessa;
  };
}

const arquivosWasm = umaVez(async () => {
  const { FilesetResolver } = await import("@mediapipe/tasks-vision");
  return FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
});

export const carregarDetectorMaos = umaVez(async () => {
  const { HandLandmarker } = await import("@mediapipe/tasks-vision");
  return HandLandmarker.createFromOptions(await arquivosWasm(), {
    baseOptions: { modelAssetPath: MODELO_MAO, delegate: DELEGADO },
    runningMode: "VIDEO",
    numHands: 2,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
});

// A pose só é carregada quando a aba Sinais é aberta pela primeira vez.
export const carregarDetectorPose = umaVez(async () => {
  const { PoseLandmarker } = await import("@mediapipe/tasks-vision");
  return PoseLandmarker.createFromOptions(await arquivosWasm(), {
    baseOptions: { modelAssetPath: MODELO_POSE, delegate: DELEGADO },
    runningMode: "VIDEO",
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
});

// Se o MediaPipe chamar as duas mãos de "Right" (acontece), a de maior
// score fica com o rótulo e a outra vai para o lado livre. Mesma regra
// de core_ai/corpo_tracker.py. Devolve { Right?: pontos, Left?: pontos }.
export function organizarMaos(resultado) {
  const lista = (resultado.landmarks || []).map((pontos, i) => {
    const categoria = resultado.handedness?.[i]?.[0] || {};
    return { pontos, lado: categoria.categoryName || "Right", score: categoria.score || 0 };
  });
  lista.sort((a, b) => b.score - a.score);

  const maos = {};
  for (const mao of lista) {
    const outro = mao.lado === "Right" ? "Left" : "Right";
    const lado = maos[mao.lado] ? outro : mao.lado;
    if (!maos[lado]) maos[lado] = mao.pontos;
  }
  return maos;
}

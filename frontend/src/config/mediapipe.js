// MediaPipe no navegador.
// A versão precisa ser a mesma do "@mediapipe/tasks-vision" no package.json,
// porque os arquivos WASM vêm do CDN e têm que casar com o JavaScript.
export const MEDIAPIPE_VERSAO = "1.0.1";
export const MEDIAPIPE_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSAO}/wasm`;

// Modelos .task servidos pela própria API (pasta models/).
export const MODELO_MAO = "/models/hand_landmarker.task";
export const MODELO_POSE = "/models/pose_landmarker_lite.task";

// "GPU" é mais rápido; troque por "CPU" se travar em algum celular Android.
export const DELEGADO = "GPU";

// Resolução pedida à webcam. A rede neural trabalha nos pontos, não nos
// pixels: baixar para 640x480 não muda a letra reconhecida.
export const CAMERA = { facingMode: "user", largura: 1280, altura: 720 };

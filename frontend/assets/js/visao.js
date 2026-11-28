// =====================================================================
// Câmera + MediaPipe no navegador.
//
// O vídeo é desenhado ESPELHADO no canvas antes da detecção, igual ao
// cv2.flip(frame, 1) da coleta em Python. Sem isso, os pontos chegam
// invertidos e os modelos erram tudo.
// =====================================================================
import {
  FilesetResolver,
  HandLandmarker,
  PoseLandmarker,
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/vision_bundle.mjs";

import { MEDIAPIPE_CDN, MODELO_MAO, MODELO_POSE } from "./config.js";

export class Visao {
  constructor(video, canvas) {
    this.video = video;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.arquivos = null;
    this.detectorMaos = null;
    this.detectorPose = null;
    this.carregandoPose = null;
    this.stream = null;
    this.ultimoTs = -1;
  }

  async carregarMaos() {
    this.arquivos = await FilesetResolver.forVisionTasks(`${MEDIAPIPE_CDN}/wasm`);
    this.detectorMaos = await HandLandmarker.createFromOptions(this.arquivos, {
      baseOptions: { modelAssetPath: MODELO_MAO, delegate: "GPU" },
      runningMode: "VIDEO",
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
  }

  // A pose só é carregada quando a aba Sinais é aberta pela primeira vez.
  carregarPose() {
    if (!this.carregandoPose) {
      this.carregandoPose = PoseLandmarker.createFromOptions(this.arquivos, {
        baseOptions: { modelAssetPath: MODELO_POSE, delegate: "GPU" },
        runningMode: "VIDEO",
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      }).then((detector) => { this.detectorPose = detector; });
    }
    return this.carregandoPose;
  }

  async iniciarCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      const erro = new Error("contexto-inseguro");
      erro.name = "ContextoInseguro";
      throw erro;
    }
    if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    this.video.srcObject = this.stream;
    await this.video.play();
    this.canvas.width = this.video.videoWidth || 1280;
    this.canvas.height = this.video.videoHeight || 720;
  }

  get pronta() {
    return this.detectorMaos && this.video.readyState >= 2;
  }

  // Desenha o frame espelhado e roda os detectores.
  // Devolve { ts, largura, altura, maos: {Right, Left}, pose }
  // com coordenadas normalizadas (0..1), como o MediaPipe entrega.
  processar(comPose) {
    const ts = Math.max(Math.round(performance.now()), this.ultimoTs + 1);
    this.ultimoTs = ts;
    const { canvas, ctx } = this;

    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(this.video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    const resultadoMaos = this.detectorMaos.detectForVideo(canvas, ts);
    const maos = organizarMaos(resultadoMaos);

    let pose = null;
    if (comPose && this.detectorPose) {
      const resultadoPose = this.detectorPose.detectForVideo(canvas, ts);
      if (resultadoPose.landmarks?.length) pose = resultadoPose.landmarks[0];
    }

    return { ts, largura: canvas.width, altura: canvas.height, maos, pose };
  }
}

// Se o MediaPipe chamar as duas mãos de "Right" (acontece), a de maior
// score fica com o rótulo e a outra vai para o lado livre. Mesma regra
// de core_ai/corpo_tracker.py.
function organizarMaos(resultado) {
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

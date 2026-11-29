// Câmera + detecção. O vídeo é desenhado ESPELHADO no canvas antes da
// detecção, igual ao cv2.flip(frame, 1) da coleta em Python. Sem isso, os
// pontos chegam invertidos e os modelos erram tudo.
import { CAMERA } from "../config";
import { organizarMaos } from "./mediapipe.js";

// O MediaPipe exige timestamps crescentes; vale para a página toda.
let ultimoTs = -1;

// Quantas mãos o detector procura agora. O detector é único na página, então
// este valor também é do módulo (e não de cada Visao). Começa em 2, como foi criado.
let numMaosAtual = 2;

export class Visao {
  constructor(video, canvas) {
    this.video = video;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.detectorMaos = null;
    this.detectorPose = null;
    this.stream = null;
    this.parada = false;
  }

  async iniciarCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      const erro = new Error("contexto-inseguro");
      erro.name = "ContextoInseguro";
      throw erro;
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: CAMERA.facingMode,
        width: { ideal: CAMERA.largura },
        height: { ideal: CAMERA.altura },
      },
      audio: false,
    });
    // O componente pode ter sido desmontado enquanto o navegador pedia permissão.
    if (this.parada) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    this.stream = stream;
    this.video.srcObject = stream;
    try {
      await this.video.play();
    } catch (erro) {
      if (erro.name === "AbortError" && this.parada) return;
      throw erro;
    }
    this.canvas.width = this.video.videoWidth || CAMERA.largura;
    this.canvas.height = this.video.videoHeight || CAMERA.altura;
  }

  parar() {
    this.parada = true;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.video.srcObject = null;
  }

  get pronta() {
    return Boolean(this.detectorMaos) && this.video.readyState >= 2;
  }

  // Alfabeto usa UMA mão; sinais usam duas. Com 2 vagas abertas, o MediaPipe
  // às vezes preenche a segunda com uma "mão fantasma" em cima da mão real.
  ajustarNumeroDeMaos(numMaos) {
    if (numMaos === numMaosAtual) return;
    numMaosAtual = numMaos;
    this.detectorMaos.setOptions({ numHands: numMaos });
  }

  // Desenha o frame espelhado e roda os detectores.
  // Devolve { ts, largura, altura, maos: {Right, Left}, pose }
  // com coordenadas normalizadas (0..1), como o MediaPipe entrega.
  processar(comPose) {
    const ts = Math.max(Math.round(performance.now()), ultimoTs + 1);
    ultimoTs = ts;
    const { canvas, ctx } = this;

    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(this.video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    this.ajustarNumeroDeMaos(comPose ? 2 : 1);
    const maos = organizarMaos(this.detectorMaos.detectForVideo(canvas, ts));

    let pose = null;
    if (comPose && this.detectorPose) {
      const resultado = this.detectorPose.detectForVideo(canvas, ts);
      if (resultado.landmarks?.length) pose = resultado.landmarks[0];
    }

    return { ts, largura: canvas.width, altura: canvas.height, maos, pose };
  }
}
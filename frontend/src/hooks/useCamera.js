import { useCallback, useEffect, useRef, useState } from "react";
import { carregarDetectorMaos, carregarDetectorPose } from "../lib/mediapipe.js";
import { Visao } from "../lib/visao.js";
import { ERRO_MODELO_POSE, traduzirErroCamera } from "../lib/erros.js";

// Ciclo de vida da câmera e dos detectores.
//
// status: "carregando-mao" -> "iniciando-camera" -> "pronta" (ou "erro")
// pose:   "ocioso" | "carregando" | "pronta" | "erro"  (só usada na aba Sinais)
//
// Os elementos <video> e <canvas> pertencem ao componente de câmera; este
// hook só recebe as refs. A câmera desliga quando o componente desmonta.
export function useCamera({ comPose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const visaoRef = useRef(null);
  const [status, setStatus] = useState("carregando-mao");
  const [pose, setPose] = useState("ocioso");
  const [erroCamera, setErroCamera] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const visao = new Visao(videoRef.current, canvasRef.current);
    let cancelado = false;

    (async () => {
      try {
        setErroCamera(null);
        setStatus("carregando-mao");
        visao.detectorMaos = await carregarDetectorMaos();
        if (cancelado) return;
        setStatus("iniciando-camera");
        await visao.iniciarCamera();
        if (cancelado) return;
        visaoRef.current = visao;
        setStatus("pronta");
      } catch (erro) {
        if (cancelado) return;
        console.error(erro);
        setErroCamera(traduzirErroCamera(erro));
        setStatus("erro");
      }
    })();

    return () => {
      cancelado = true;
      visaoRef.current = null;
      visao.parar();
    };
  }, [tentativa]);

  // O modelo de pose só é baixado quando a aba Sinais é aberta.
  useEffect(() => {
    const visao = visaoRef.current;
    if (status !== "pronta" || !comPose || !visao || visao.detectorPose) return;
    let cancelado = false;
    setPose("carregando");
    carregarDetectorPose()
      .then((detector) => {
        if (cancelado) return;
        visao.detectorPose = detector;
        setPose("pronta");
      })
      .catch((erro) => {
        if (cancelado) return;
        console.error(erro);
        setPose("erro");
      });
    return () => {
      cancelado = true;
      setPose((atual) => (atual === "carregando" ? "ocioso" : atual));
    };
  }, [status, comPose]);

  const reiniciar = useCallback(() => {
    setPose("ocioso");
    setTentativa((n) => n + 1);
  }, []);

  const erro = erroCamera ?? (pose === "erro" && comPose ? ERRO_MODELO_POSE : null);

  return { videoRef, canvasRef, visaoRef, status, pose, erro, reiniciar };
}

import AvisoCamera from "./AvisoCamera.jsx";
import SelosCamera from "./SelosCamera.jsx";

// Só apresenta: o vídeo, o canvas onde o laço desenha e os selos. Quem
// controla câmera e detecção é o hook useCamera.
export default function CameraView({ videoRef, canvasRef, selo, fps, erro, dica, aoTentarDeNovo }) {
  return (
    <div className="camera">
      <div className="camera__quadro">
        <video ref={videoRef} playsInline muted />
        <canvas ref={canvasRef} aria-label="Imagem da câmera com os pontos das mãos" />
        <SelosCamera selo={selo} fps={fps} />
        {erro && <AvisoCamera erro={erro} aoTentarDeNovo={aoTentarDeNovo} />}
      </div>
      <p className="camera__dica">{dica}</p>
    </div>
  );
}

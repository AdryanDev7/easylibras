import { useEffect } from "react";
import { useLatest } from "./useLatest.js";

// Laço principal: a cada frame da tela, processa a câmera e entrega o
// quadro detectado para `aoQuadro(quadro, ctx)`. O FPS é informado a cada
// meio segundo (não a cada frame) para não re-renderizar a página à toa.
export function useLacoQuadros({ visaoRef, ativo, comPose, aoQuadro, aoFps }) {
  const aoQuadroRef = useLatest(aoQuadro);
  const aoFpsRef = useLatest(aoFps);
  const comPoseRef = useLatest(comPose);

  useEffect(() => {
    if (!ativo) return;
    let id = 0;
    let fps = 0;
    let ultimoQuadro = performance.now();
    let ultimoAviso = 0;

    const laco = () => {
      id = requestAnimationFrame(laco);
      const visao = visaoRef.current;
      if (!visao?.pronta) return;

      const quadro = visao.processar(comPoseRef.current);
      aoQuadroRef.current(quadro, visao.ctx);

      const agora = performance.now();
      fps = 0.9 * fps + 0.1 * (1000 / Math.max(agora - ultimoQuadro, 1));
      ultimoQuadro = agora;
      if (agora - ultimoAviso > 500) {
        ultimoAviso = agora;
        aoFpsRef.current(Math.round(fps));
      }
    };

    id = requestAnimationFrame(laco);
    return () => cancelAnimationFrame(id);
  }, [ativo, visaoRef, aoQuadroRef, aoFpsRef, comPoseRef]);
}

import { useState } from "react";
import { DICAS_CAMERA } from "../config";
import CameraView from "../components/camera/CameraView.jsx";
import PainelAlfabeto from "../components/alfabeto/PainelAlfabeto.jsx";
import PainelSinais from "../components/sinais/PainelSinais.jsx";
import { useAlfabeto } from "../hooks/useAlfabeto.js";
import { useAtalhos } from "../hooks/useAtalhos.js";
import { useCamera } from "../hooks/useCamera.js";
import { useLacoQuadros } from "../hooks/useLacoQuadros.js";
import { useListaApi } from "../hooks/useListaApi.js";
import { useSinais } from "../hooks/useSinais.js";
import { SELO_INICIAL, seloDeCarregamento } from "../lib/seloCamera.js";
import { api } from "../services/api.js";

// Telas com câmera (Alfabeto e Sinais). A câmera fica ligada ao trocar de
// aba; cada modo é um hook com a sua lógica, e os painéis só apresentam.
export default function EstudioPage({ modo, saude, aoMudarConexao }) {
  const noAlfabeto = modo === "alfabeto";

  const camera = useCamera({ comPose: !noAlfabeto });
  const alfabeto = useAlfabeto({ ativo: noAlfabeto, aoMudarConexao });
  const sinais = useSinais({ ativo: !noAlfabeto });
  const letras = useListaApi(api.letras, saude?.modelo_carregado);
  const listaSinais = useListaApi(api.sinais, saude?.sinais_carregados);

  const [selo, setSelo] = useState(SELO_INICIAL);
  const [fps, setFps] = useState(0);

  const aoQuadro = (quadro, ctx) => {
    const proximo = (noAlfabeto ? alfabeto : sinais).aoQuadro(quadro, ctx);
    // Mesmo conteúdo = mesmo objeto = o React não re-renderiza.
    setSelo((atual) => (atual.texto === proximo.texto && atual.estado === proximo.estado ? atual : proximo));
  };

  useLacoQuadros({
    visaoRef: camera.visaoRef,
    ativo: camera.status === "pronta",
    comPose: !noAlfabeto,
    aoQuadro,
    aoFps: setFps,
  });

  useAtalhos({
    aoEspaco: noAlfabeto ? alfabeto.espaco : sinais.alternarGravacao,
    aoApagar: noAlfabeto ? alfabeto.apagar : sinais.apagar,
    aoLimpar: noAlfabeto ? alfabeto.limpar : sinais.limpar,
  });

  return (
    <section className="estudio">
      <CameraView
        videoRef={camera.videoRef}
        canvasRef={camera.canvasRef}
        selo={seloDeCarregamento(camera) ?? selo}
        fps={fps}
        erro={camera.erro}
        dica={DICAS_CAMERA[modo]}
        aoTentarDeNovo={camera.reiniciar}
      />
      {noAlfabeto ? (
        <PainelAlfabeto
          leitura={alfabeto.leitura}
          texto={alfabeto.texto}
          letras={letras}
          aoEspaco={alfabeto.espaco}
          aoApagar={alfabeto.apagar}
          aoLimpar={alfabeto.limpar}
        />
      ) : (
        <PainelSinais sinais={sinais} listaSinais={listaSinais} />
      )}
    </section>
  );
}

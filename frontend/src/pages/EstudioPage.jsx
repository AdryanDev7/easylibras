import { useState } from "react";
import { nomeDoSinal } from "../config";
import CameraView from "../components/camera/CameraView.jsx";
import ResultadoAlfabeto from "../components/alfabeto/ResultadoAlfabeto.jsx";
import OpcoesSinais from "../components/sinais/OpcoesSinais.jsx";
import ResultadoSinais from "../components/sinais/ResultadoSinais.jsx";
import Cartao from "../components/ui/Cartao.jsx";
import CartaoTexto from "../components/ui/CartaoTexto.jsx";
import ListaEtiquetas from "../components/ui/ListaEtiquetas.jsx";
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
export default function EstudioPage({ modo, saude }) {
  const noAlfabeto = modo === "alfabeto";

  const camera = useCamera({ comPose: !noAlfabeto });
  const alfabeto = useAlfabeto({ ativo: noAlfabeto });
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

  const ativa = noAlfabeto ? alfabeto : sinais;
  useAtalhos({
    aoEspaco: noAlfabeto ? alfabeto.espaco : sinais.alternarGravacao,
    aoApagar: ativa.apagar,
    aoLimpar: ativa.limpar,
    aoPontuar: ativa.pontuar,
  });

  const sinalAtivo = sinais.resultado?.tipo === "reconhecido" ? sinais.resultado.sinal : null;

  return (
    <section className="estudio">
      {/* Só em Sinais: opções em cima de tudo, na largura toda */}
      {!noAlfabeto && (
        <OpcoesSinais
          opcoes={sinais.opcoes}
          aoMudar={sinais.definirOpcao}
          gravandoManual={sinais.gravandoManual}
          aoAlternarGravacao={sinais.alternarGravacao}
        />
      )}

      <CameraView
        videoRef={camera.videoRef}
        canvasRef={camera.canvasRef}
        selo={seloDeCarregamento(camera) ?? selo}
        fps={fps}
        erro={camera.erro}
        aoTentarDeNovo={camera.reiniciar}
      />

      <aside className="painel" aria-label={noAlfabeto ? "Resultado do alfabeto" : "Resultado dos sinais"}>
        {noAlfabeto ? <ResultadoAlfabeto leitura={alfabeto.leitura} /> : <ResultadoSinais sinais={sinais} />}
        <CartaoTexto
          titulo={noAlfabeto ? "Texto" : "Frase"}
          texto={noAlfabeto ? alfabeto.texto : sinais.frase}
          aoEspaco={noAlfabeto ? alfabeto.espaco : undefined}
          aoApagar={ativa.apagar}
          aoLimpar={ativa.limpar}
          aoPontuar={ativa.pontuar}
        />
      </aside>

      {/* Embaixo, ocupando a largura toda */}
      {noAlfabeto ? (
        <Cartao como="section" className="cartao--cadastrados" titulo="Letras que o modelo conhece">
          <ListaEtiquetas
            {...letras}
            ativo={alfabeto.leitura.letra}
            mensagemErro="Modelo do alfabeto não carregado. Rode: python -m core_ai.train"
          />
        </Cartao>
      ) : (
        <Cartao como="section" className="cartao--cadastrados" titulo="Sinais cadastrados">
          <ListaEtiquetas
            {...listaSinais}
            ativo={sinalAtivo}
            rotulo={nomeDoSinal}
            mensagemErro="Modelo de sinais não carregado. Rode: python -m core_ai.treinar_sinais"
          />
        </Cartao>
      )}
    </section>
  );
}
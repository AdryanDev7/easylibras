import Botao from "../ui/Botao.jsx";

// Mensagens para cada tipo de erro (códigos vêm de lib/erros.js).
function mensagem({ codigo, detalhe }) {
  switch (codigo) {
    case "contexto-inseguro":
      return {
        titulo: "Câmera bloqueada pelo navegador",
        corpo: (
          <>
            O navegador só libera a câmera em <code>http://localhost</code> ou em <code>https://</code>.
            Abra a página pelo endereço <code>http://localhost:8000</code>.
          </>
        ),
      };
    case "permissao":
      return {
        titulo: "Permissão de câmera negada",
        corpo: "Libere a câmera para este site no ícone ao lado do endereço e clique em tentar de novo.",
      };
    case "camera":
      return {
        titulo: "Câmera não encontrada",
        corpo: "Confira se a webcam está conectada e se nenhum outro programa (Zoom, Teams, OBS) está usando ela.",
      };
    case "modelo-pose":
      return {
        titulo: "Modelo do corpo indisponível",
        corpo: (
          <>
            Não consegui carregar <code>models/pose_landmarker_lite.task</code>. Reinicie a API com internet
            para ela baixar o arquivo.
          </>
        ),
      };
    default:
      return {
        titulo: "Não foi possível iniciar",
        corpo: (
          <>
            Confira se a API está no ar e se há internet para baixar o MediaPipe.
            <br /><br />
            <code>{detalhe}</code>
          </>
        ),
      };
  }
}

export default function AvisoCamera({ erro, aoTentarDeNovo }) {
  const { titulo, corpo } = mensagem(erro);
  return (
    <div className="camera__aviso">
      <div className="camera__aviso-caixa">
        <h2>{titulo}</h2>
        <p>{corpo}</p>
        <Botao onClick={aoTentarDeNovo}>Tentar de novo</Botao>
      </div>
    </div>
  );
}

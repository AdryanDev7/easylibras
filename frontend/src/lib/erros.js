// Traduz erros do navegador/MediaPipe em códigos que a interface sabe mostrar.
export function traduzirErroCamera(erro) {
  switch (erro?.name) {
    case "ContextoInseguro":
      return { codigo: "contexto-inseguro" };
    case "NotAllowedError":
      return { codigo: "permissao" };
    case "NotFoundError":
    case "NotReadableError":
      return { codigo: "camera" };
    default:
      return { codigo: "generico", detalhe: erro?.message ?? String(erro) };
  }
}

export const ERRO_MODELO_POSE = { codigo: "modelo-pose" };

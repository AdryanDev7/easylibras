// Lista de "etiquetas" (letras ou sinais conhecidos), com a ativa destacada.
export default function ListaEtiquetas({
  itens, carregando, erro, ativo, rotulo = (valor) => valor, mensagemErro,
}) {
  if (carregando) return <div className="etiquetas"><span className="vazio">Carregando…</span></div>;
  if (erro) return <div className="etiquetas"><span className="vazio">{mensagemErro}</span></div>;
  if (!itens.length) return <div className="etiquetas"><span className="vazio">Nenhum ainda</span></div>;

  return (
    <div className="etiquetas">
      {itens.map((valor) => (
        <span key={valor} className={`etiqueta${valor === ativo ? " etiqueta--ativa" : ""}`}>
          {rotulo(valor)}
        </span>
      ))}
    </div>
  );
}

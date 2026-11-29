// Checkbox com rótulo e uma ajuda opcional em letra menor.
export default function CaixaOpcao({ rotulo, ajuda, marcada, aoMudar }) {
  return (
    <label className="opcao">
      <input type="checkbox" checked={marcada} onChange={(e) => aoMudar(e.target.checked)} />
      <span>{rotulo} {ajuda && <small>{ajuda}</small>}</span>
    </label>
  );
}

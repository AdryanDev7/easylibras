// Termos e descrições (<dl>), com nota opcional embaixo.
export default function ListaDefinicoes({ itens, nota }) {
  return (
    <>
      <dl className="parametros">
        {itens.map(({ termo, descricao }) => (
          <div key={termo}><dt>{termo}</dt><dd>{descricao}</dd></div>
        ))}
      </dl>
      {nota && <p className="nota">{nota}</p>}
    </>
  );
}

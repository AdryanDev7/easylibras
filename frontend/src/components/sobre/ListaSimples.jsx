// Lista de textos curtos. `className` permite trocar o visual (ex.: "equipe").
export default function ListaSimples({ itens, className = "lista-simples" }) {
  return (
    <ul className={className}>
      {itens.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

// Lista em que cada item tem um título em negrito seguido do texto.
// `ordenada` usa <ol> (passos); senão, <ul>.
export default function ListaTitulada({ itens, ordenada = false, className }) {
  const Tag = ordenada ? "ol" : "ul";
  return (
    <Tag className={className}>
      {itens.map(({ titulo, texto }) => (
        <li key={titulo}><b>{titulo}</b> {texto}</li>
      ))}
    </Tag>
  );
}

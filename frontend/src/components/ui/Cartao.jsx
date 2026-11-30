// Cartão com título; `acoes` (botões) aparecem ao lado do título.
export default function Cartao({ titulo, acoes, como: Tag = "div", className = "", children }) {
  return (
    <Tag className={`cartao${className ? ` ${className}` : ""}`}>
      {acoes ? (
        <div className="cartao__cabecalho">
          <h2 className="cartao__titulo">{titulo}</h2>
          {acoes}
        </div>
      ) : (
        <h2 className="cartao__titulo">{titulo}</h2>
      )}
      {children}
    </Tag>
  );
}

// Caixa onde o texto/frase montado aparece (anunciado a leitores de tela).
export default function TextoSaida({ children }) {
  return <p className="texto-saida" aria-live="polite">{children}</p>;
}

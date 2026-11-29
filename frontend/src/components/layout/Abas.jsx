import { ROTAS, ROTULOS_ROTAS } from "../../config";

export default function Abas({ rota }) {
  return (
    <nav className="abas" aria-label="Seções">
      {ROTAS.map((item) => (
        <a
          key={item}
          className="abas__item"
          href={`#${item}`}
          aria-current={item === rota ? "page" : undefined}
        >
          {ROTULOS_ROTAS[item]}
        </a>
      ))}
    </nav>
  );
}

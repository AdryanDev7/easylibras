import Abas from "./Abas.jsx";
import BotaoTema from "./BotaoTema.jsx";
import StatusApi from "./StatusApi.jsx";

export default function Header({ rota, status, tema, aoAlternarTema }) {
  return (
    <header className="topo">
      <div className="topo__conteudo">
        <a className="marca" href="#alfabeto" aria-label="EasyLibras, início">
          <img src="/logo.svg" alt="" width="28" height="28" />
          <span className="marca__nome">EasyLibras</span>
        </a>
        <Abas rota={rota} />
        <StatusApi status={status} />
        <BotaoTema tema={tema} aoAlternar={aoAlternarTema} />
      </div>
    </header>
  );
}

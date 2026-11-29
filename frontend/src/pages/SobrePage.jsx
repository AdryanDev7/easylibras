import Cartao from "../components/ui/Cartao.jsx";
import ListaDefinicoes from "../components/sobre/ListaDefinicoes.jsx";
import ListaSimples from "../components/sobre/ListaSimples.jsx";
import ListaTitulada from "../components/sobre/ListaTitulada.jsx";
import SobreIntro from "../components/sobre/SobreIntro.jsx";
import {
  DADOS, EQUIPE, INTRO, NOTA_PARAMETROS, PARAMETROS, PASSOS, PROXIMO_PASSO, TECNOLOGIAS,
} from "../data/sobre.js";

export default function SobrePage() {
  return (
    <section className="sobre">
      <SobreIntro {...INTRO} />

      <div className="sobre__grade">
        <Cartao como="article" titulo="Como funciona">
          <ListaTitulada ordenada className="passos" itens={PASSOS} />
        </Cartao>

        <Cartao como="article" titulo="O que o sistema observa">
          <ListaDefinicoes itens={PARAMETROS} nota={NOTA_PARAMETROS} />
        </Cartao>

        <Cartao como="article" titulo="Tecnologias">
          <ListaSimples itens={TECNOLOGIAS} />
        </Cartao>

        <Cartao como="article" titulo="Dados">
          <ListaTitulada className="lista-simples" itens={DADOS} />
        </Cartao>

        <Cartao como="article" titulo={PROXIMO_PASSO.titulo}>
          <p className="paragrafo">{PROXIMO_PASSO.texto}</p>
        </Cartao>

        <Cartao como="article" titulo="Equipe">
          <ListaSimples className="equipe" itens={EQUIPE} />
        </Cartao>
      </div>
    </section>
  );
}

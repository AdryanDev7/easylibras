import Footer from "./components/layout/Footer.jsx";
import Header from "./components/layout/Header.jsx";
import { useRota } from "./hooks/useRota.js";
import { useSaudeApi } from "./hooks/useSaudeApi.js";
import { useTema } from "./hooks/useTema.js";
import EstudioPage from "./pages/EstudioPage.jsx";
import SobrePage from "./pages/SobrePage.jsx";

export default function App() {
  const rota = useRota();
  const saude = useSaudeApi();
  const { tema, alternar } = useTema();
  const noSobre = rota === "sobre";

  return (
    <>
      <Header rota={rota} tema={tema} aoAlternarTema={alternar} />
      <main className="pagina">
        {noSobre ? <SobrePage /> : <EstudioPage modo={rota} saude={saude} />}
      </main>
      {noSobre && <Footer />}
    </>
  );
}

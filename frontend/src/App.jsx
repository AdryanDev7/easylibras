import { useState } from "react";
import Footer from "./components/layout/Footer.jsx";
import Header from "./components/layout/Header.jsx";
import { useRota } from "./hooks/useRota.js";
import { useSaudeApi } from "./hooks/useSaudeApi.js";
import { useTema } from "./hooks/useTema.js";
import { descreverStatus } from "./lib/statusApi.js";
import EstudioPage from "./pages/EstudioPage.jsx";
import SobrePage from "./pages/SobrePage.jsx";

export default function App() {
  const rota = useRota();
  const saude = useSaudeApi();
  const { tema, alternar } = useTema();
  const [conexaoAberta, setConexaoAberta] = useState(false);

  const status = descreverStatus({ saude, rota, conexaoAberta });

  return (
    <>
      <Header rota={rota} status={status} tema={tema} aoAlternarTema={alternar} />
      <main className="pagina">
        {rota === "sobre" ? (
          <SobrePage />
        ) : (
          <EstudioPage modo={rota} saude={saude} aoMudarConexao={setConexaoAberta} />
        )}
      </main>
      <Footer />
    </>
  );
}

// Barra de confiança. `valor` vai de 0 a 1.
export default function Medidor({ valor, baixa = false }) {
  const largura = `${Math.round(Math.min(Math.max(valor, 0), 1) * 100)}%`;
  return (
    <div className="medidor" aria-hidden="true">
      <div className={`medidor__barra${baixa ? " medidor__barra--baixa" : ""}`} style={{ width: largura }} />
    </div>
  );
}

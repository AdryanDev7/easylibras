// Selos sobre o vídeo: estado (canto esquerdo) e fps (canto direito).
export default function SelosCamera({ selo, fps }) {
  return (
    <>
      <div className={`camera__selo camera__selo--${selo.estado}`}>{selo.texto}</div>
      <div className="camera__fps">{fps ? `${fps} fps` : ""}</div>
    </>
  );
}

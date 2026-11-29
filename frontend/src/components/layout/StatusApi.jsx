const CLASSE_PONTO = { ok: " status__ponto--ok", erro: " status__ponto--erro", alerta: "" };

export default function StatusApi({ status }) {
  return (
    <div className="status" role="status" aria-live="polite">
      <span className={`status__ponto${CLASSE_PONTO[status.nivel]}`} />
      <span>{status.texto}</span>
    </div>
  );
}

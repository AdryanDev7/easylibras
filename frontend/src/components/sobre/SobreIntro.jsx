export default function SobreIntro({ sobrelinha, titulo, lead }) {
  return (
    <div className="sobre__intro">
      <p className="sobrelinha">{sobrelinha}</p>
      <h1>{titulo}</h1>
      <p className="sobre__lead">{lead}</p>
    </div>
  );
}

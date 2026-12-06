export default function GameTop({ title, onExit }) {
  return (
    <div className="ovtop">
      <h3>{title}</h3>
      <button className="ghost" onClick={onExit}>Sair</button>
    </div>
  );
}

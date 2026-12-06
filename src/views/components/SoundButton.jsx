export default function SoundButton({ label, pressed, onToggle }) {
  return <button className="som" type="button" aria-pressed={pressed} onClick={onToggle}>{label}</button>;
}

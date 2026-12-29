export default function MusicButton({ playing, onToggle }) {
  return (
    <button
      className={`music-btn ${playing ? "spin" : ""}`}
      onClick={onToggle}
      aria-label={playing ? "Pause music" : "Play music"}
    >
      {playing ? "🎵" : "🔇"}
    </button>
  );
}

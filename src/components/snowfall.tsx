import "./snowfall.css";

// Keep the initial distribution identical on the server and during hydration.
const flakes = Array.from({ length: 25 }, (_, i) => {
  const size = 11 + (i * 7) % 10;
  const duration = 23 - size / 2 + (i % 3);
  return {
    left: `${(i * 61.803 + 3) % 100}%`,
    width: size,
    opacity: 0.32 + (i % 6) * 0.08,
    animationDuration: `${duration}s, ${3 + (i % 7) * 0.45}s`,
    animationDelay: `-${duration * ((i * 37) % 101) / 101}s, -${i * 0.7}s`,
  };
});

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((style, index) => <span key={index} style={style} />)}
    </div>
  );
}

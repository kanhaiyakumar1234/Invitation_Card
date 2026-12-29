import { useMemo } from "react";

const IMGS = ["/image/petal-1.svg", "/image/petal-2.svg", "/image/petal-3.svg"];

// Realistic rose petals that tumble and sway down the cover.
export default function RosePetals({ count = 20 }) {
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = Math.random;
        return {
          key: i,
          style: {
            "--x": `${r() * 96}%`,
            "--s": `${16 + r() * 18}px`,
            "--d": `${8 + r() * 7}s`,
            "--dl": `${-r() * 15}s`,
            "--sw": `${20 + r() * 40}px`,
            "--sd": `${2.2 + r() * 2.5}s`,
            "--td": `${3 + r() * 4}s`,
            "--img": `url(${IMGS[i % IMGS.length]})`,
          },
        };
      }),
    [count]
  );
  return (
    <div className="rose-petals" aria-hidden="true">
      {petals.map((p) => (
        <span key={p.key} className="rp" style={p.style}>
          <span className="rp-sw">
            <i className="rp-in" />
          </span>
        </span>
      ))}
    </div>
  );
}

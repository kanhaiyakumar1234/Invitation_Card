import { useEffect, useRef } from "react";

// 3D card carousel. items: [{ src?, alt?, ph?, cap? }] - cards without src show the ph emoji and cap text.
// Controlled: the parent owns the active index so it can show matching text.
export default function Carousel({ items, idx, setIdx, dots = true }) {
  const n = items.length;
  const drag = useRef(null);
  const go = (step) => setIdx((i) => (i + step + n) % n);

  // slow auto-advance; restarts after every manual change
  useEffect(() => {
    if (n < 2) return undefined;
    const t = setTimeout(() => setIdx((i) => (i + 1) % n), 4500);
    return () => clearTimeout(t);
  }, [idx, n, setIdx]);

  const half = Math.floor(n / 2);
  const onDown = (e) => {
    drag.current = e.clientX;
  };
  const onUp = (e) => {
    if (drag.current == null) return;
    const dx = e.clientX - drag.current;
    drag.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  return (
    <div className="eg-car">
      <div
        className="eg-stage3d"
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (drag.current = null)}
      >
        {items.map((it, i) => {
          const d = ((i - idx + n + half) % n) - half;
          const a = Math.abs(d);
          return (
            <figure
              key={i}
              className={`eg-card ${d === 0 ? "on" : ""}`}
              style={{
                "--d": d,
                transform: `translateX(${d * 54}%) translateZ(${-a * 90}px) rotateY(${d * -32}deg) scale(${1 - a * 0.14})`,
                opacity: a > 1 ? 0 : a === 1 ? 0.7 : 1,
                zIndex: 10 - a,
                pointerEvents: a > 1 ? "none" : "auto",
              }}
              aria-hidden={d !== 0}
              onClick={() => d !== 0 && go(d)}
            >
              {it.src ? (
                <img src={it.src} alt={it.alt || ""} loading="lazy" decoding="async" draggable="false" />
              ) : (
                <div className="eg-ph">
                  <span>{it.ph}</span>
                  <small>{it.cap}</small>
                </div>
              )}
            </figure>
          );
        })}
      </div>
      {n > 1 && (
        <div className="eg-nav">
          <button type="button" className="eg-btn" onClick={() => go(-1)} aria-label="Previous photo">
            ‹
          </button>
          {dots ? (
            <div className="eg-dots">
              {items.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={`eg-dot ${i === idx ? "on" : ""}`}
                  onClick={() => setIdx(i)}
                  aria-label={`Photo ${i + 1}`}
                />
              ))}
            </div>
          ) : (
            <span className="eg-count">
              {idx + 1} / {n}
            </span>
          )}
          <button type="button" className="eg-btn" onClick={() => go(1)} aria-label="Next photo">
            ›
          </button>
        </div>
      )}
    </div>
  );
}

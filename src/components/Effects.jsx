import { useEffect, useMemo, useRef, useState } from "react";

const COLORS = ["#ff8fab", "#ffb3c6", "#f9c74f", "#f9844a", "#ffd166", "#ff5d8f", "#ffffff", "#e76f51", "#c77dff"];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

const makePetals = (n, minD, maxD, maxDelay) =>
  Array.from({ length: n }, () => ({
    c: pick(),
    w: Math.round(rand(9, 18)),
    x: rand(0, 100),
    d: rand(minD, maxD),
    delay: rand(0, maxDelay),
    sw: rand(2.5, 5),
  }));

function Petal({ p, once }) {
  return (
    <span
      className={`petal ${once ? "once" : ""}`}
      style={{ "--x": `${p.x}%`, "--d": `${p.d}s`, "--delay": `${p.delay}s` }}
    >
      <i style={{ "--c": p.c, "--w": `${p.w}px`, "--sw": `${p.sw}s` }} />
    </span>
  );
}

// Petals falling over the page: a heavy shower right after opening, then a light steady fall.
function PetalFall() {
  const small = typeof window !== "undefined" && window.innerWidth < 640;
  const steady = useMemo(() => makePetals(small ? 10 : 18, 9, 16, 14), [small]);
  const shower = useMemo(() => makePetals(small ? 26 : 44, 4, 8, 2.5), [small]);
  const [showerOn, setShowerOn] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowerOn(false), 11000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="petals" aria-hidden="true">
      {showerOn && shower.map((p, i) => <Petal key={`s${i}`} p={p} once />)}
      {steady.map((p, i) => (
        <Petal key={i} p={p} />
      ))}
    </div>
  );
}

// Tap or click anywhere to release a small burst of petals.
function TapBurst() {
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    const onDown = (e) => {
      if (e.target.closest?.("input, textarea, select, iframe, .menu, .menu-btn, .music-btn, .lightbox")) return;
      const id = Math.random();
      const parts = Array.from({ length: 10 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 10 + rand(-0.3, 0.3);
        const r = rand(40, 95);
        return {
          dx: Math.cos(a) * r,
          dy: Math.sin(a) * r - 20,
          c: pick(),
          s: Math.round(rand(8, 14)),
        };
      });
      setBursts((b) => [...b.slice(-5), { id, x: e.clientX, y: e.clientY, parts }]);
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1000);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  return (
    <>
      {bursts.map((b) => (
        <div className="burst" key={b.id} style={{ left: b.x, top: b.y }} aria-hidden="true">
          {b.parts.map((p, i) => (
            <i key={i} style={{ "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--c": p.c, "--s": `${p.s}px` }} />
          ))}
        </div>
      ))}
    </>
  );
}

function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div className="progress" aria-hidden="true">
      <span ref={bar} />
    </div>
  );
}

export default function Effects() {
  return (
    <>
      <ScrollProgress />
      <PetalFall />
      <TapBurst />
    </>
  );
}

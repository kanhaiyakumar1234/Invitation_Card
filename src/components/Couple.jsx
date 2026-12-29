import { useEffect, useRef, useState } from "react";
import { useReveal } from "../hooks";
import "../couple.css";

// template geometry (native pixels of Bride_groom_template.png, 497 x 792)
const W = 497;
const TOP = 290;
const MID = 350;
const BOTTOM = 152;
const BOTTOM_AT = 640;

// diya flames: [centre x, top y, bottom y, kind] in template pixels
const BIG = 17;
const SMALL = 11;
const TOP_FLAMES = [
  [250, 7, 51, "big"],
  [155, 37, 63],
  [346, 36, 63],
  [86, 81, 107],
  [415, 80, 108],
  [54, 168, 196],
  [447, 167, 196],
  [35, 242, 271],
  [466, 242, 271],
];
const BOTTOM_FLAMES = [
  [250, 668, 714, "big"],
  [158, 716, 742],
  [343, 716, 742],
];

const pc = (v, of) => `${((v / of) * 100).toFixed(3)}%`;

function Flames({ list, offset, height, seed = 0 }) {
  return list.map(([cx, y0, y1, kind], i) => {
    const big = kind === "big";
    const w = big ? BIG : SMALL;
    const r = big ? 62 : 30;
    const cy = (y0 + y1) / 2 + (y1 - y0) * 0.1 - offset;
    const k = i + seed;
    const vars = {
      "--d": `${(1.05 + ((k * 37) % 9) / 10).toFixed(2)}s`,
      "--dl": `${(-((k * 53) % 17) / 10).toFixed(1)}s`,
      "--hd": `${(2.2 + ((k * 29) % 8) / 10).toFixed(1)}s`,
    };
    return (
      <span key={i} className="dy" style={vars} aria-hidden="true">
        {big && (
          <span
            className="dy-rays"
            style={{ left: pc(cx - 58, W), top: pc(cy - 58, height), width: pc(116, W) }}
          />
        )}
        <span
          className="dy-halo"
          style={{ left: pc(cx - r, W), top: pc(cy - r, height), width: pc(r * 2, W) }}
        />
        <svg
          className="dy-flame"
          viewBox="0 0 20 44"
          preserveAspectRatio="none"
          style={{
            left: pc(cx - w / 2, W),
            top: pc(y0 - offset, height),
            width: pc(w, W),
            height: pc(y1 - y0, height),
          }}
        >
          <path
            d="M10 0C11.5 9 19 17 19 29C19 37.5 15 44 10 44C5 44 1 37.5 1 29C1 17 8.5 9 10 0Z"
            fill="url(#dyGrad)"
          />
        </svg>
      </span>
    );
  });
}

// How many (alternately mirrored) copies of the middle strip fill the free height without visible stretching.
function useMidCount() {
  const ref = useRef(null);
  const [n, setN] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const calc = () => {
      const unit = (el.clientWidth * MID) / W;
      if (!unit) return;
      setN(Math.max(1, 2 * Math.round((el.clientHeight / unit - 1) / 2) + 1));
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, n];
}

export default function Couple({ wedding }) {
  const { bride, groom, story } = wedding;
  const [ref, shown] = useReveal();
  const [midRef, n] = useMidCount();

  const person = (p, emoji, role, rel) => (
    <div className="cp-card">
      <span className="cp-role">{role}</span>
      {p.photo ? (
        <img className="cp-photo" src={p.photo} alt={p.full} loading="lazy" decoding="async" />
      ) : (
        <div className="cp-photo cp-avatar">{emoji}</div>
      )}
      <h3 className="script cp-name">{p.full}</h3>
      {p.father || p.mother ? (
        <div className="cp-parents">
          <span className="cp-rel">{rel}</span>
          {p.father && <p>{p.father}</p>}
          {p.mother && <p>{p.mother}</p>}
        </div>
      ) : (
        p.parents && <p className="cp-parents">{p.parents}</p>
      )}
      {p.location && <p className="cp-loc">📍 {p.location}</p>}
    </div>
  );

  return (
    <section id="couple" ref={ref} className="cp">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <radialGradient id="dyGrad" cx="50%" cy="78%" r="62%">
            <stop offset="0" stopColor="#fffff2" />
            <stop offset="0.3" stopColor="#fff2a6" />
            <stop offset="0.62" stopColor="#ffc938" />
            <stop offset="0.86" stopColor="#ff8c12" stopOpacity="0.92" />
            <stop offset="1" stopColor="#ff6a00" stopOpacity="0.15" />
          </radialGradient>
        </defs>
      </svg>

      <div className="cp-stage">
        <div className="cp-bg" aria-hidden="true">
          <div className="cp-top">
            <img src="/image/couple/top.webp" width={W} height={TOP} alt="" decoding="async" />
            <Flames list={TOP_FLAMES} offset={0} height={TOP} />
          </div>
          <div className="cp-mid" ref={midRef}>
            {Array.from({ length: n }, (_, i) => (
              <div key={i} className={`cp-mid-i ${i % 2 ? "flip" : ""}`} />
            ))}
          </div>
          <div className="cp-bottom">
            <img src="/image/couple/bottom.webp" width={W} height={BOTTOM} alt="" decoding="async" />
            <Flames list={BOTTOM_FLAMES} offset={BOTTOM_AT} height={BOTTOM} seed={9} />
          </div>
        </div>

        <div className={`cp-content reveal ${shown ? "in" : ""}`}>
          <h2 className="script cp-title">Bride &amp; Groom</h2>
          <span className="cp-orn">✿ ❦ ✿</span>
          {story && <p className="cp-story">{story}</p>}
          <div className="cp-couple">
            {person(groom, "🤵", "The Groom", "Son of")}
            <span className="cp-heart" aria-hidden="true">♥</span>
            {person(bride, "👰", "The Bride", "Daughter of")}
          </div>
        </div>
      </div>
    </section>
  );
}

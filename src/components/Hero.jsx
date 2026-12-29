import { useEffect, useState } from "react";
import { useCountdown } from "../hooks";
import RosePetals from "./RosePetals";
import "../date.css";

const fmt = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

// slice heights in template pixels (width 860)
const TOP = 470;
const MID = 303;
const BOTTOM = 517;

// How many (alternately mirrored) copies of the middle strip fill the screen without visible stretching.
function midCount() {
  if (typeof window === "undefined") return 1;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(vw, vh * 0.666);
  const free = vh - (w * (TOP + BOTTOM)) / 860;
  const r = free / ((w * MID) / 860);
  return Math.max(1, 2 * Math.round((r - 1) / 2) + 1);
}

function useMidCount() {
  const [n, setN] = useState(midCount);
  useEffect(() => {
    const on = () => setN(midCount());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return n;
}

// Regions of the peacock picture (% of the sprite) that move on their own.
const HEAD = [[69, 0], [100, 0], [100, 21.9], [69, 21.9]];
const BODY = [[0, 0], [69, 0], [69, 19.2], [100, 19.2], [100, 38.5], [55, 27], [0, 13.8]];
const TAIL = [[0, 11], [55, 24.3], [100, 35.8], [100, 100], [0, 100]];
const HEAD_PIVOT = [82, 19.5];
const TAIL_PIVOT = [88, 35];

const clip = (pts, mirror) =>
  `polygon(${pts.map(([x, y]) => `${mirror ? 100 - x : x}% ${y}%`).join(",")})`;
const origin = ([x, y], mirror) => `${mirror ? 100 - x : x}% ${y}%`;

function Peacock({ side }) {
  const mirror = side === "r";
  const src = `/image/date/peacock-${side}.webp`;
  return (
    <div className={`dt-peacock dt-${side}`} aria-hidden="true">
      <img
        className="pk pk-body"
        src={src}
        alt=""
        decoding="async"
        draggable="false"
        style={{ clipPath: clip(BODY, mirror) }}
      />
      <img
        className="pk pk-tail"
        src={src}
        alt=""
        decoding="async"
        draggable="false"
        style={{ clipPath: clip(TAIL, mirror), transformOrigin: origin(TAIL_PIVOT, mirror) }}
      />
      <img
        className="pk pk-head"
        src={src}
        alt=""
        decoding="async"
        draggable="false"
        style={{ clipPath: clip(HEAD, mirror), transformOrigin: origin(HEAD_PIVOT, mirror) }}
      />
    </div>
  );
}

export default function Hero({ wedding }) {
  const t = useCountdown(wedding.date);
  const n = useMidCount();
  return (
    <header className="hero hero-tpl" id="home">
      <div className="dt-stage">
        <img
          className="dt-top"
          src="/image/date/top.webp"
          width="860"
          height={TOP}
          alt=""
          decoding="async"
          fetchPriority="high"
        />
        <div className="dt-mid">
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className={`dt-mid-i ${i % 2 ? "flip" : ""}`} />
          ))}
        </div>
        <div className="dt-bottom">
          <img src="/image/date/bottom.webp" width="860" height={BOTTOM} alt="" decoding="async" />
          <Peacock side="l" />
          <Peacock side="r" />
        </div>

        <RosePetals count={18} />

        <div className="dt-content">
          {wedding.heroPhoto && <img className="dt-photo" src={wedding.heroPhoto} alt="" decoding="async" />}
          <p className="eyebrow">We are getting married</p>
          <h1 className="script hero-names">
            {wedding.groom.name}
            <span className="amp"> &amp; </span>
            {wedding.bride.name}
          </h1>
          <p className="hero-date">{fmt(wedding.date)}</p>
          <div className="countdown">
            {[
              ["Days", t.days],
              ["Hours", t.hours],
              ["Mins", t.minutes],
              ["Secs", t.seconds],
            ].map(([label, v]) => (
              <div className="count-box" key={label}>
                <strong>{String(v).padStart(2, "0")}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <a href="#couple" className="scroll-down" aria-label="Scroll down">
        ⌄
      </a>
    </header>
  );
}

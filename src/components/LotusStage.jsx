import { useReveal } from "../hooks";
import { hitBell } from "./Cover";
import "../engagement.css";

const W = 519;
const TOP = 330;
const BOTTOM = 431;

// Hanging bells cut out of the template (px in the top slice; px = x of the chain, the swing pivot).
const BELLS = [
  { src: "/image/engagement/bell-1.webp", x: 10, y: 88, w: 29, px: 25, amp: 3.5, dur: 2.5, dl: 0 },
  { src: "/image/engagement/bell-2.webp", x: 32, y: 158, w: 31, px: 48, amp: 3.2, dur: 2.9, dl: -1.1 },
  { src: "/image/engagement/bell-3.webp", x: 480, y: 88, w: 29, px: 495, amp: 3.5, dur: 2.7, dl: -0.6 },
  { src: "/image/engagement/bell-4.webp", x: 457, y: 158, w: 31, px: 472, amp: 3.2, dur: 2.3, dl: -1.7 },
];

// Lotus flowers cut out of the template (px in the bottom slice). glow: soft pink light behind it.
const LOTUS = [
  { n: "l-bud1", x: 0, y: 169, w: 22, h: 30, rot: 2.5, dur: 4.6, dl: -0.4 },
  { n: "r-bud1", x: 497, y: 168, w: 22, h: 32, rot: -2.5, dur: 4.9, dl: -2.1 },
  { n: "l-bud2", x: 25, y: 188, w: 35, h: 40, rot: 2.5, dur: 5.2, dl: -1.3 },
  { n: "r-bud2", x: 462, y: 188, w: 33, h: 41, rot: -2.5, dur: 4.4, dl: -3 },
  { n: "l-mid", x: 41, y: 224, w: 91, h: 85, rot: 2, dur: 5.6, dl: -0.9, glow: true },
  { n: "r-mid", x: 387, y: 224, w: 92, h: 86, rot: -2, dur: 5.3, dl: -2.6, glow: true },
  { n: "l-big", x: 0, y: 290, w: 125, h: 132, rot: 1.5, dur: 6, dl: -1.8, glow: true },
  { n: "r-big", x: 395, y: 290, w: 124, h: 132, rot: -1.5, dur: 6.4, dl: -3.9, glow: true },
];

const pc = (v, of) => `${((v / of) * 100).toFixed(3)}%`;

// Lotus-arch template page (animated bells and lotus). Used by the Engagement and Family sections.
export default function LotusStage({ id, children }) {
  const [ref, shown] = useReveal();
  return (
    <section id={id} ref={ref} className="eg">
      <div className="eg-stage">
        <div className="eg-bg" aria-hidden="true">
          <div className="eg-topw">
            <img className="eg-top" src="/image/engagement/top.webp" width={W} height={TOP} alt="" decoding="async" />
            {BELLS.map((b) => (
              <img
                key={b.src}
                className="tc-bell eg-bell"
                src={b.src}
                alt=""
                decoding="async"
                draggable="false"
                onPointerDown={hitBell}
                onAnimationEnd={(e) => e.currentTarget.classList.remove("hit")}
                style={{
                  left: pc(b.x, W),
                  top: pc(b.y, TOP),
                  width: pc(b.w, W),
                  transformOrigin: `${(((b.px - b.x) / b.w) * 100).toFixed(1)}% 0`,
                  "--amp": `${b.amp}deg`,
                  "--dur": `${b.dur}s`,
                  "--dl": `${b.dl}s`,
                }}
              />
            ))}
          </div>
          <div className="eg-mid" />
          <div className="eg-botw">
            <img
              className="eg-bottom"
              src="/image/engagement/bottom.webp"
              width={W}
              height={BOTTOM}
              alt=""
              decoding="async"
            />
            {LOTUS.filter((l) => l.glow).map((l) => {
              const r = l.w * 0.85;
              return (
                <span
                  key={`g-${l.n}`}
                  className="eg-glow"
                  style={{
                    left: pc(l.x + l.w / 2 - r, W),
                    top: pc(l.y + l.h * 0.45 - r, BOTTOM),
                    width: pc(r * 2, W),
                    "--dur": `${l.dur}s`,
                    "--dl": `${l.dl}s`,
                  }}
                />
              );
            })}
            {LOTUS.map((l) => (
              <img
                key={l.n}
                className="eg-lotus"
                src={`/image/engagement/lotus-${l.n}.webp`}
                alt=""
                decoding="async"
                draggable="false"
                style={{
                  left: pc(l.x, W),
                  top: pc(l.y, BOTTOM),
                  width: pc(l.w, W),
                  "--rot": `${l.rot}deg`,
                  "--dur": `${l.dur}s`,
                  "--dl": `${l.dl}s`,
                }}
              />
            ))}
          </div>
        </div>

        <div className={`eg-content reveal ${shown ? "in" : ""}`}>{children}</div>
      </div>
    </section>
  );
}

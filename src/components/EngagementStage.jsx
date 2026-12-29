import { useReveal } from "../hooks";
import { hitBell } from "./Cover";
import data from "../engagementSprites.json";
import "../engagement.css";
import "../engbg.css";

const { CW, TOPH, BOTH, sprites } = data;

const pc = (v, of) => `${((v / of) * 100).toFixed(3)}%`;
const origin = (s) => `${(((s.px - s.x) / s.w) * 100).toFixed(1)}% ${(((s.py - s.y) / s.h) * 100).toFixed(1)}%`;
const place = (s, H) => ({ left: pc(s.x, CW), top: pc(s.y, H), width: pc(s.w, CW), transformOrigin: origin(s) });

const strands = sprites.filter((s) => s.group === "strand");
const lanterns = sprites.filter((s) => s.group === "lantern");
const rings = sprites.find((s) => s.group === "rings");

// Engagement page on the Engagement_bckg template: lanterns swing left and right, the hanging vines sway
// and the rings spin. The sprites are cut out of the template (see engagementSprites.json).
export default function EngagementStage({ id, children }) {
  const [ref, shown] = useReveal();
  return (
    <section id={id} ref={ref} className="eb">
      <div className="eb-stage">
        <div className="eb-bg" aria-hidden="true">
          <div className="eb-topw">
            <img className="eb-top" src="/image/engbg/top.webp" width={CW} height={TOPH} alt="" decoding="async" />
            {strands.map((s, i) => (
              <img
                key={s.id}
                className="eb-strand"
                src={`/image/engbg/${s.id}.webp`}
                alt=""
                decoding="async"
                draggable="false"
                style={{
                  ...place(s, TOPH),
                  "--amp": `${Math.min(3.4, Math.max(1, 630 / s.h)).toFixed(2)}deg`,
                  "--dur": `${(3.6 + (i % 3) * 0.8).toFixed(1)}s`,
                  "--dl": `${(-0.9 * i).toFixed(1)}s`,
                }}
              />
            ))}
            {lanterns.map((s, i) => {
              const cx = s.x + s.w / 2,
                cy = s.y + s.h * 0.5,
                r = s.w * 0.75;
              return (
                <span
                  key={`g-${s.id}`}
                  className="eb-lglow"
                  style={{
                    left: pc(cx - r, CW),
                    top: pc(cy - r, TOPH),
                    width: pc(r * 2, CW),
                    "--dur": `${2.4 + i * 0.5}s`,
                    "--dl": `${-0.7 * i}s`,
                  }}
                />
              );
            })}
            {lanterns.map((s, i) => (
              <img
                key={s.id}
                className="eb-lantern"
                src={`/image/engbg/${s.id}.webp`}
                alt=""
                decoding="async"
                draggable="false"
                onPointerDown={hitBell}
                onAnimationEnd={(e) => e.currentTarget.classList.remove("hit")}
                style={{
                  ...place(s, TOPH),
                  "--amp": "6deg",
                  "--dur": `${2.7 + i * 0.4}s`,
                  "--dl": `${i ? -1.4 : 0}s`,
                }}
              />
            ))}
          </div>
          <div className="eb-mid" />
          <div className="eb-botw">
            <img className="eb-bottom" src="/image/engbg/bottom.webp" width={CW} height={BOTH} alt="" decoding="async" />
            <span
              className="eb-rglow"
              style={{
                left: pc(rings.x - rings.w * 0.1, CW),
                top: pc(rings.y - rings.h * 0.4, BOTH),
                width: pc(rings.w * 1.2, CW),
              }}
            />
            <img
              className="eb-rings"
              src="/image/engbg/rings.webp"
              alt=""
              decoding="async"
              draggable="false"
              style={{ ...place(rings, BOTH) }}
            />
          </div>
        </div>

        <div className={`eb-content reveal ${shown ? "in" : ""}`}>{children}</div>
      </div>
    </section>
  );
}

import { useReveal } from "../hooks";
import { hitBell } from "./Cover";
import "../celebration.css";

const W = 445;
const TOP = 453;
const OX = 1; // template crop offset
const OY = 3;

// Hanging pieces cut out of the template (x, y, w, h and pivot in template pixels).
// ring: tapping makes it ring. glows: jewel highlights that twinkle (template pixels).
const PIECES = [
  { id: "w-l", x: 1, y: 128, w: 25, h: 268, px: 14, py: 128, amp: 1.4, dur: 3.6, dl: -0.8 },
  { id: "w-r", x: 421, y: 128, w: 26, h: 268, px: 433, py: 128, amp: 1.4, dur: 3.9, dl: -2.2 },
  { id: "m-l", x: 31, y: 108, w: 22, h: 142, px: 41, py: 108, amp: 2, dur: 3.2, dl: -1.4 },
  { id: "m-r", x: 397, y: 108, w: 22, h: 142, px: 407, py: 108, amp: 2, dur: 3.5, dl: -0.3 },
  { id: "p-l", x: 17, y: 252, w: 18, h: 199, px: 28, py: 252, amp: 3, dur: 2.6, dl: -1.2, ring: true },
  { id: "p-r", x: 412, y: 252, w: 22, h: 199, px: 417, py: 252, amp: 3, dur: 2.9, dl: -0.4, ring: true },
  {
    id: "a-l", x: 128, y: 180, w: 22, h: 88, px: 138, py: 180, amp: 4, dur: 2.4, dl: -0.5, ring: true,
    glows: [{ x: 138, y: 222, r: 8, c: "#ff4d6d", dl: 0 }, { x: 138, y: 248, r: 11, c: "#ffffff", dl: -1.1 }],
  },
  {
    id: "a-r", x: 297, y: 180, w: 22, h: 88, px: 309, py: 180, amp: 4, dur: 2.7, dl: -1.9, ring: true,
    glows: [{ x: 308, y: 222, r: 8, c: "#52f0d0", dl: -0.6 }, { x: 309, y: 248, r: 11, c: "#ffffff", dl: -1.7 }],
  },
  {
    id: "b-l", x: 103, y: 214, w: 27, h: 102, px: 114, py: 214, amp: 4.5, dur: 2.8, dl: -1.6, ring: true,
    glows: [{ x: 114, y: 296, r: 11, c: "#35ffd2", dl: -0.9 }],
  },
  {
    id: "b-r", x: 317, y: 214, w: 27, h: 102, px: 333, py: 214, amp: 4.5, dur: 2.5, dl: -0.2, ring: true,
    glows: [{ x: 333, y: 296, r: 11, c: "#ff6f8f", dl: -1.4 }],
  },
  {
    id: "c-l", x: 76, y: 242, w: 37, h: 154, px: 92, py: 242, amp: 3.6, dur: 3.1, dl: -0.9, ring: true,
    glows: [{ x: 92, y: 307, r: 8, c: "#52f0d0", dl: -0.3 }, { x: 92, y: 383, r: 12, c: "#ffb347", dl: -1.6 }],
  },
  {
    id: "c-r", x: 334, y: 242, w: 37, h: 154, px: 355, py: 242, amp: 3.6, dur: 2.8, dl: -2.3, ring: true,
    glows: [{ x: 355, y: 307, r: 8, c: "#52f0d0", dl: -1.2 }, { x: 355, y: 383, r: 12, c: "#ffb347", dl: -0.1 }],
  },
];

const pc = (v, of) => `${((v / of) * 100).toFixed(3)}%`;

// events that get artwork instead of the emoji icon, matched by title
const EVENT_ART = {
  wedding: "/image/celebration/icon-garland.svg",
  haldi: "/image/celebration/icon-haldi.svg",
  mehendi: "/image/celebration/icon-mehendi.svg",
  reception: "/image/celebration/icon-reception.svg",
};

function Piece({ p }) {
  const ringProps = p.ring
    ? { onPointerDown: hitBell, onAnimationEnd: (e) => e.currentTarget.classList.remove("hit") }
    : {};
  return (
    <div
      className={`ce-sp ${p.ring ? "ring" : ""}`}
      {...ringProps}
      style={{
        left: pc(p.x - OX, W),
        top: pc(p.y - OY, TOP),
        width: pc(p.w, W),
        height: pc(p.h, TOP),
        transformOrigin: `${(((p.px - p.x) / p.w) * 100).toFixed(1)}% ${(((p.py - p.y) / p.h) * 100).toFixed(1)}%`,
        "--amp": `${p.amp}deg`,
        "--dur": `${p.dur}s`,
        "--dl": `${p.dl}s`,
      }}
    >
      <img src={`/image/celebration/sp-${p.id}.webp`} alt="" decoding="async" draggable="false" />
      {(p.glows || []).map((g, i) => (
        <span
          key={i}
          className="ce-gl"
          style={{
            left: pc(g.x - p.x, p.w),
            top: pc(g.y - p.y, p.h),
            width: pc(g.r * 2, p.w),
            "--c": g.c,
            "--tw": `${2.2 + i * 0.7}s`,
            "--dl": `${g.dl}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function Celebration({ wedding }) {
  const [ref, shown] = useReveal();
  return (
    <section id="events" ref={ref} className="ce">
      <div className="ce-stage">
        <div className="ce-bg" aria-hidden="true">
          <div className="ce-topw">
            <img className="ce-top" src="/image/celebration/top.webp" width={W} height={TOP} alt="" decoding="async" />
            {PIECES.map((p) => (
              <Piece key={p.id} p={p} />
            ))}
          </div>
          <div className="ce-mid" />
          <img className="ce-bottom" src="/image/celebration/bottom.webp" width={W} height={326} alt="" decoding="async" />
        </div>

        <div className={`ce-content reveal ${shown ? "in" : ""}`}>
          <h2 className="script ce-title">Celebrations</h2>
          <span className="ce-orn">✿ ❦ ✿</span>
          <div className="timeline ce-list">
            {wedding.events.map((e, i) => (
              <div className="card event" key={i} style={{ "--i": i }}>
                <div className="event-icon">
                  {EVENT_ART[e.title.trim().toLowerCase()] ? (
                    <img className="event-art" src={EVENT_ART[e.title.trim().toLowerCase()]} alt="" draggable="false" />
                  ) : (
                    e.icon
                  )}
                </div>
                <h3>{e.title}</h3>
                <p className="event-when">
                  {e.date} &middot; {e.time}
                </p>
                <p className="event-venue">📍 {e.venue}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

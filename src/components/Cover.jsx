import Chariot from "./Chariot";
import RosePetals from "./RosePetals";
import "../cover.css";

// Hanging bells that were cut out of the template; positions are % of the top slice.
const BELLS = [
  { src: "/image/cover/bell-1.webp", l: 13.89, t: 28.72, w: 8.93, o: 48.9, amp: 7, dur: 2.6, dl: 0 },
  { src: "/image/cover/bell-2.webp", l: 77.98, t: 35.47, w: 8.33, o: 54.8, amp: 8, dur: 2.2, dl: -0.7 },
  { src: "/image/cover/bell-3.webp", l: 86.9, t: 49.32, w: 6.85, o: 53.6, amp: 9, dur: 2.0, dl: -1.2 },
  { src: "/image/cover/bell-4.webp", l: 93.06, t: 61.49, w: 6.94, o: 55.7, amp: 9, dur: 2.4, dl: -0.4 },
];

let audioCtx;
function ring() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx || new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime;
    const master = audioCtx.createGain();
    master.gain.value = 0.16;
    master.connect(audioCtx.destination);
    [[1, 1], [2.76, 0.5], [5.4, 0.28], [8.93, 0.12]].forEach(([m, g]) => {
      const o = audioCtx.createOscillator();
      const e = audioCtx.createGain();
      o.type = "sine";
      o.frequency.value = 1180 * m;
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(g, t + 0.01);
      e.gain.exponentialRampToValueAtTime(0.0001, t + 2 / Math.sqrt(m));
      o.connect(e);
      e.connect(master);
      o.start(t);
      o.stop(t + 2.2);
    });
  } catch {
    /* sound is optional */
  }
}

export function hitBell(e) {
  const el = e.currentTarget;
  el.classList.remove("hit");
  void el.offsetWidth;
  el.classList.add("hit");
  ring();
}

export default function Cover({ wedding, onOpen, closing }) {
  const open = () => {
    ring();
    onOpen();
  };

  return (
    <div className={`cover tcover ${closing ? "cover-out" : ""}`}>
      <div className="tc-stage">
        <div className="tc-top">
          <img
            src="/image/cover/top.webp"
            width="1008"
            height="592"
            alt=""
            decoding="async"
            fetchPriority="high"
          />
          {BELLS.map((b) => (
            <img
              key={b.src}
              className="tc-bell"
              src={b.src}
              alt=""
              decoding="async"
              draggable="false"
              onPointerDown={hitBell}
              onAnimationEnd={(e) => e.currentTarget.classList.remove("hit")}
              style={{
                left: `${b.l}%`,
                top: `${b.t}%`,
                width: `${b.w}%`,
                transformOrigin: `${b.o}% 0`,
                "--amp": `${b.amp}deg`,
                "--dur": `${b.dur}s`,
                "--dl": `${b.dl}s`,
              }}
            />
          ))}
        </div>
        <div className="tc-mid" />
        <div className="tc-bottom">
          <img src="/image/cover/bottom.webp" width="1008" height="598" alt="" decoding="async" />
          <div className="tc-lane">
            <div className="tc-chariot">
              <Chariot />
            </div>
          </div>
        </div>

        <RosePetals />

        <div className="tc-content">
          {wedding.ganeshPhoto && (
            <img className="tc-ganesh" src={wedding.ganeshPhoto} alt="Lord Ganesh" decoding="async" />
          )}
          <div className="shloka tc-shloka" lang="sa">
            <p>वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।</p>
            <p>निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥</p>
          </div>
          <p className="cover-small">The wedding of</p>
          <h1 className="script cover-names">
            {wedding.groom.name}
            <span className="amp"> &amp; </span>
            {wedding.bride.name}
          </h1>
          <p className="cover-small">You are cordially invited</p>
          <button className="btn pulse" onClick={open}>
            ✉ Open Invitation
          </button>
        </div>
      </div>
    </div>
  );
}

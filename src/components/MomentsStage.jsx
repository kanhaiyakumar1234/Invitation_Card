import { useReveal } from "../hooks";
import data from "../momentsSprites.json";
import "../engagement.css";
import "../moments.css";

const { CW, CH, roses, lights } = data;

const pc = (v, of) => `${((v / of) * 100).toFixed(3)}%`;

// Our Moments page on the Our_moments_template: roses bloom, the fairy lights twinkle and the
// photo carousel sits on the card in the middle. The roses are cut out of the template.
export default function MomentsStage({ id, children }) {
  const [ref, shown] = useReveal();
  return (
    <section id={id} ref={ref} className="om">
      <div className="om-stage">
        <img className="om-plate" src="/image/moments/plate.webp" width={CW} height={CH} alt="" decoding="async" />
        <span className="om-halo" aria-hidden="true" />
        {roses.map((r, i) => (
          <img
            key={r.id}
            className="om-rose"
            src={`/image/moments/${r.id}.webp`}
            alt=""
            aria-hidden="true"
            decoding="async"
            draggable="false"
            style={{
              left: pc(r.x, CW),
              top: pc(r.y, CH),
              width: pc(r.w, CW),
              "--dur": `${(4.6 + (i % 3) * 0.7).toFixed(1)}s`,
              "--dl": `${(-1.1 * i).toFixed(1)}s`,
              "--rot": `${i % 2 ? -2 : 2}deg`,
            }}
          />
        ))}
        {lights.map((l, i) => (
          <span
            key={i}
            className="om-lt"
            aria-hidden="true"
            style={{
              left: pc(l.x, CW),
              top: pc(l.y, CH),
              width: pc(44 * l.s, CW),
              "--dur": `${(1.5 + ((i * 0.37) % 1.7)).toFixed(2)}s`,
              "--dl": `${(-((i * 0.53) % 3)).toFixed(2)}s`,
            }}
          />
        ))}
        <div className={`om-paper reveal ${shown ? "in" : ""}`}>{children}</div>
      </div>
    </section>
  );
}

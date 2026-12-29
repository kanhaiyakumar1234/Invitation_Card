import { useReveal } from "../hooks";
import data from "../venueSprites.json";
import "../venue.css";

const { CW, CH, sprites } = data;
const SPLIT = 232; // template row where the sky band is stretched to fit the content

const pc = (v, of) => `${((v / of) * 100).toFixed(3)}%`;
const leaves = sprites.find((s) => s.id === "leaves");
const roses = sprites.filter((s) => s.id.startsWith("rose-"));

const sprite = (s, sliceTop, sliceH, cls, style) => (
  <img
    key={s.id}
    className={cls}
    src={`/image/venue/${s.id}.webp`}
    alt=""
    aria-hidden="true"
    decoding="async"
    draggable="false"
    style={{
      left: pc(s.x, CW),
      top: pc(s.y - sliceTop, sliceH),
      width: pc(s.w, CW),
      transformOrigin: `${(((s.px - s.x) / s.w) * 100).toFixed(1)}% ${(((s.py - s.y) / s.h) * 100).toFixed(1)}%`,
      ...style,
    }}
  />
);

// Venue page on the Venue_template: the foliage at the top sways and the roses in the vase bloom.
// The picture is cut into a top slice, a stretched sky band and a bottom slice so the map fits in between.
export default function VenueStage({ id, children }) {
  const [ref, shown] = useReveal();
  return (
    <section id={id} ref={ref} className="vn">
      <div className="vn-stage">
        <div className="vn-top" style={{ aspectRatio: `${CW} / ${SPLIT}` }}>
          <img src="/image/venue/top.webp" width={CW} height={SPLIT} alt="" decoding="async" />
          {sprite(leaves, 0, SPLIT, "vn-leaves")}
        </div>
        <div className="vn-bot" style={{ aspectRatio: `${CW} / ${CH - SPLIT}` }}>
          <img src="/image/venue/bottom.webp" width={CW} height={CH - SPLIT} alt="" decoding="async" />
          {roses.map((r, i) =>
            sprite(r, SPLIT, CH - SPLIT, "vn-rose", {
              "--dur": `${(3.6 + (i % 4) * 0.6).toFixed(1)}s`,
              "--dl": `${(-0.9 * i).toFixed(1)}s`,
              "--rot": `${i % 2 ? -2.2 : 2.2}deg`,
            })
          )}
        </div>
        <div className={`vn-body reveal ${shown ? "in" : ""}`}>{children}</div>
      </div>
    </section>
  );
}

import { useState } from "react";
import LotusStage from "./LotusStage";
import Carousel from "./Carousel";

const ICONS = { father: "👨", mother: "👩", brother: "👦", sister: "👧" };

// "Mr. Sharma (Father)" -> { name: "Mr. Sharma", role: "Father" }
const parse = (m) => {
  const x = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(m);
  return x ? { name: x[1] || x[2], role: x[2] } : { name: m, role: "" };
};

// One family (bride / groom): its own card carousel and a caption that follows the active card.
// Photos are matched to the members in the same order.
function FamilyBlock({ family }) {
  const [idx, setIdx] = useState(0);
  const people = family.members.map((m, k) => ({ ...parse(m), photo: family.photos?.[k] }));
  if (!people.length) return null;

  const items = people.map((p) => ({
    src: p.photo,
    alt: p.role ? `${p.role} - ${p.name}` : p.name,
    ph: ICONS[p.role.toLowerCase()] || "👪",
    cap: p.role || "Family",
  }));
  const cur = people[Math.min(idx, people.length - 1)];

  return (
    <div className="fm-block">
      <Carousel items={items} idx={idx} setIdx={setIdx} />
      <div className="fm-cap" key={idx} aria-live="polite">
        <p className="eg-when">{family.title}</p>
        <h3 className="script eg-title fm-role">{cur.role || cur.name}</h3>
        <span className="eg-orn">✿ ❦ ✿</span>
        {cur.role && <p className="eg-text fm-name">{cur.name}</p>}
      </div>
    </div>
  );
}

export default function Family({ wedding }) {
  return (
    <LotusStage id="family">
      <h2 className="script eg-title fm-head">Our Families</h2>
      {wedding.family.map((f, i) => (
        <FamilyBlock key={i} family={f} />
      ))}
    </LotusStage>
  );
}

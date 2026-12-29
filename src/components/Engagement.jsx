import { useState } from "react";
import EngagementStage from "./EngagementStage";
import Carousel from "./Carousel";

// shown until engagement photos are uploaded in the admin panel
const PLACEHOLDERS = ["💍", "🌸", "💐"];

export default function Engagement({ wedding }) {
  const { engagement: e } = wedding;
  const [idx, setIdx] = useState(0);
  const items =
    e.photos.length > 0
      ? e.photos.map((src, i) => ({ src, alt: `Engagement ${i + 1}` }))
      : PLACEHOLDERS.map((ph) => ({ ph, cap: "Engagement photo" }));
  return (
    <EngagementStage id="engagement">
      <Carousel items={items} idx={idx} setIdx={setIdx} />
      <h2 className="script eg-title">{e.title}</h2>
      <span className="eg-orn">✿ ❦ ✿</span>
      <p className="eg-when">
        {e.date} &middot; {e.venue}
      </p>
      <p className="eg-text">{e.text}</p>
    </EngagementStage>
  );
}

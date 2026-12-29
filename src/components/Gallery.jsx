import { useState } from "react";
import MomentsStage from "./MomentsStage";
import Carousel from "./Carousel";

// shown until gallery photos are uploaded in the admin panel
const PLACEHOLDERS = ["📸", "💕", "🌹"];

export default function Gallery({ wedding }) {
  const [idx, setIdx] = useState(0);
  const items =
    wedding.photos.length > 0
      ? wedding.photos.map((src, i) => ({ src, alt: `Couple moment ${i + 1}` }))
      : PLACEHOLDERS.map((ph) => ({ ph, cap: "Our moment" }));
  return (
    <MomentsStage id="gallery">
      <h2 className="script eg-title">Our Moments</h2>
      <Carousel items={items} idx={idx} setIdx={setIdx} dots={items.length <= 8} />
    </MomentsStage>
  );
}

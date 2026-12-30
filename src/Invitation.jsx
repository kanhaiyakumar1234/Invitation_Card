import { useEffect, useRef, useState } from "react";
import { api } from "./api";
import Cover from "./components/Cover";
import Hero from "./components/Hero";
import Couple from "./components/Couple";
import Celebration from "./components/Celebration";
import Engagement from "./components/Engagement";
import Family from "./components/Family";
import Gallery from "./components/Gallery";
import Venue from "./components/Venue";
import MusicButton from "./components/MusicButton";
import Menu from "./components/Menu";
import Effects from "./components/Effects";

// Combine saved text content with uploaded photo URLs
export const buildWedding = (content, photos) => {
  const first = (slot) => photos[slot]?.[0]?.url;
  return {
    ...content,
    song: first("song") || "/Song/Vachindamma.mp3",
    songIntro: first("songIntro") || "/Song/ganesh-mantra.mp3",
    heroPhoto: first("hero"),
    ganeshPhoto: first("ganesh"),
    groom: { ...content.groom, photo: first("groom") },
    bride: { ...content.bride, photo: first("bride") },
    engagement: { ...content.engagement, photos: (photos.engagement || []).map((p) => p.url) },
    family: content.family.map((f, i) => ({
      ...f,
      photos: (photos[i === 0 ? "familyBride" : "familyGroom"] || []).map((p) => p.url),
    })),
    photos: (photos.gallery || []).map((p) => p.url),
  };
};

export default function Invitation({ slug }) {
  const audioRef = useRef(null); // song 2: after opening
  const introRef = useRef(null); // song 1: opening screen
  const switching = useRef(false);
  const [wedding, setWedding] = useState(null);
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(false);
  const [closing, setClosing] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    api
      .get(slug)
      .then(({ content, photos }) => {
        const w = buildWedding(content, photos);
        setWedding(w);
        document.title = `${w.groom.name} & ${w.bride.name} - Wedding Invitation`;
      })
      .catch((e) => setError(e.message));
  }, [slug]);

  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
  }, [opened]);

  // Song 1 on the opening screen. Browsers may block autoplay, so if it is
  // blocked it starts on the visitor's first touch/click/key press instead.
  const hasIntro = Boolean(wedding?.songIntro);
  useEffect(() => {
    const intro = introRef.current;
    if (!hasIntro || !intro || opened) return;
    const events = ["pointerdown", "keydown"];
    const stop = () => events.forEach((ev) => document.removeEventListener(ev, start));
    function start(e) {
      if (e.target?.closest?.(".btn")) return; // the Open button switches songs itself
      intro.play().then(stop).catch(() => {});
    }
    intro.play().catch(() => events.forEach((ev) => document.addEventListener(ev, start)));
    return stop;
  }, [hasIntro, opened]);

  if (error) return <div className="state-msg">{error}</div>;
  if (!wedding) return <div className="state-msg">Loading…</div>;

  // Opening the invitation is a user gesture, so song 2 is allowed to start here.
  const open = () => {
    const main = audioRef.current;
    if (main) {
      switching.current = true;
      introRef.current?.pause();
      main.play().catch(() => {});
    }
    setClosing(true);
    setTimeout(() => setOpened(true), 700);
  };

  const toggle = () => {
    const a = audioRef.current || introRef.current;
    if (!a) return;
    a.paused ? a.play().catch(() => {}) : a.pause();
  };

  const hasMusic = Boolean(wedding.song || wedding.songIntro);

  return (
    <>
      {wedding.songIntro && (
        <audio
          ref={introRef}
          src={wedding.songIntro}
          loop
          preload="auto"
          onPlay={() => setPlaying(true)}
          onPause={() => !switching.current && setPlaying(false)}
        />
      )}
      {wedding.song && (
        <audio
          ref={audioRef}
          src={wedding.song}
          loop
          preload={wedding.songIntro ? "none" : "auto"}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
      {!opened && <Cover wedding={wedding} onOpen={open} closing={closing} />}
      {opened && (
        <main>
          <Menu />
          <Effects />
          {hasMusic && <MusicButton playing={playing} onToggle={toggle} />}
          <Hero wedding={wedding} />
          <Couple wedding={wedding} />
          <Engagement wedding={wedding} />
          <Celebration wedding={wedding} />
          <Family wedding={wedding} />
          <Gallery wedding={wedding} />
          <Venue wedding={wedding} />
          <footer className="footer">
            <p className="script">
              {wedding.groom.name} &amp; {wedding.bride.name}
            </p>
            <p>Thank you for being a part of our special day ♥</p>
            <p className="footer-credit">Developed by :- Kanhaiya Kumar</p>
          </footer>
        </main>
      )}
    </>
  );
}





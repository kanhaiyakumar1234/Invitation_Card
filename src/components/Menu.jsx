import { useState } from "react";

const links = [
  ["home", "Home"],
  ["couple", "Bride & Groom"],
  ["engagement", "Engagement"],
  ["events", "Celebrations"],
  ["family", "Families"],
  ["gallery", "Gallery"],
  ["venue", "Venue"],
];

export default function Menu() {
  const [open, setOpen] = useState(false);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <button
        className="menu-btn"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
      >
        {open ? "✕" : "☰"}
      </button>
      <div className={`menu-overlay ${open ? "show" : ""}`} onClick={() => setOpen(false)} />
      <nav className={`menu ${open ? "show" : ""}`} aria-hidden={!open}>
        <p className="script menu-title">Menu</p>
        {links.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={(e) => go(e, id)} tabIndex={open ? 0 : -1}>
            {label}
          </a>
        ))}
        <a className="menu-admin" href="/admin" tabIndex={open ? 0 : -1}>
          🔒 Admin
        </a>
      </nav>
    </>
  );
}

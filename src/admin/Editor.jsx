import { useEffect, useState } from "react";
import { api } from "../api";
import PhotoSlot from "./PhotoSlot";

const setIn = (obj, path, value) => {
  const [head, ...rest] = path;
  const copy = Array.isArray(obj) ? [...obj] : { ...obj };
  copy[head] = rest.length ? setIn(obj[head], rest, value) : value;
  return copy;
};

function Field({ label, value, onChange, type = "text", rows }) {
  return (
    <label className="field">
      <span>{label}</span>
      {rows ? (
        <textarea rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type={type} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function Group({ title, children }) {
  return (
    <fieldset className="group">
      <legend>{title}</legend>
      {children}
    </fieldset>
  );
}

export default function Editor({ slug, onBack }) {
  const [content, setContent] = useState(null);
  const [photos, setPhotos] = useState({});
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(slug)
      .then((d) => {
        setContent(d.content);
        setPhotos(d.photos);
      })
      .catch((e) => setError(e.message));
  }, [slug]);

  if (error && !content) return <p className="err">{error}</p>;
  if (!content) return <p>Loading…</p>;

  const set = (path) => (value) => {
    setStatus("");
    setContent((c) => setIn(c, path, value));
  };
  const slot = (name, label, extra) => (
    <PhotoSlot slug={slug} slot={name} label={label} photos={photos} onChange={setPhotos} {...extra} />
  );

  const save = async () => {
    setError("");
    setStatus("Saving…");
    try {
      const d = await api.save(slug, content);
      setContent(d.content);
      setStatus("Saved ✔");
    } catch (e) {
      setStatus("");
      setError(e.message);
    }
  };

  const addEvent = () =>
    set(["events"])([...content.events, { title: "", date: "", time: "", venue: "", icon: "🎉" }]);
  const removeEvent = (i) => set(["events"])(content.events.filter((_, idx) => idx !== i));

  return (
    <div>
      <div className="bar">
        <button className="btn-sm ghost" onClick={onBack}>
          ← All invitations
        </button>
        <a className="btn-sm ghost" href={`/${slug}`} target="_blank" rel="noopener noreferrer">
          View /{slug} ↗
        </a>
      </div>

      <Group title="Bride & Groom">
        <div className="two">
          <Field label="Groom short name" value={content.groom.name} onChange={set(["groom", "name"])} />
          <Field label="Bride short name" value={content.bride.name} onChange={set(["bride", "name"])} />
          <Field label="Groom full name" value={content.groom.full} onChange={set(["groom", "full"])} />
          <Field label="Bride full name" value={content.bride.full} onChange={set(["bride", "full"])} />
          <Field label="Groom's father" value={content.groom.father} onChange={set(["groom", "father"])} />
          <Field label="Bride's father" value={content.bride.father} onChange={set(["bride", "father"])} />
          <Field label="Groom's mother" value={content.groom.mother} onChange={set(["groom", "mother"])} />
          <Field label="Bride's mother" value={content.bride.mother} onChange={set(["bride", "mother"])} />
          <Field label="Groom's location" value={content.groom.location} onChange={set(["groom", "location"])} />
          <Field label="Bride's location" value={content.bride.location} onChange={set(["bride", "location"])} />
        </div>
        <Field
          label="Wedding date & time (countdown)"
          type="datetime-local"
          value={content.date.slice(0, 16)}
          onChange={set(["date"])}
        />
        <Field label="Welcome message / story" rows={4} value={content.story} onChange={set(["story"])} />
        {slot("ganesh", "Ganesh ji image (opening screen)")}
        {slot("hero", "Cover / hero background photo")}
        {slot("groom", "Groom photo")}
        {slot("bride", "Bride photo")}
        {slot("songIntro", "Song 1 - plays on the opening screen, before opening (MP3)", { accept: "audio/mpeg,.mp3", audio: true })}
        {slot("song", "Song 2 - plays after the invitation is opened (MP3)", { accept: "audio/mpeg,.mp3", audio: true })}
      </Group>

      <Group title="Engagement">
        <Field label="Section title" value={content.engagement.title} onChange={set(["engagement", "title"])} />
        <div className="two">
          <Field label="Date" value={content.engagement.date} onChange={set(["engagement", "date"])} />
          <Field label="Venue" value={content.engagement.venue} onChange={set(["engagement", "venue"])} />
        </div>
        <Field label="Description" rows={3} value={content.engagement.text} onChange={set(["engagement", "text"])} />
        {slot("engagement", "Engagement photos")}
      </Group>

      <Group title="Celebrations / Events">
        {content.events.map((ev, i) => (
          <div className="item" key={i}>
            <div className="two">
              <Field label="Event name" value={ev.title} onChange={set(["events", i, "title"])} />
              <Field label="Icon (emoji)" value={ev.icon} onChange={set(["events", i, "icon"])} />
              <Field label="Date" value={ev.date} onChange={set(["events", i, "date"])} />
              <Field label="Time" value={ev.time} onChange={set(["events", i, "time"])} />
            </div>
            <Field label="Venue" value={ev.venue} onChange={set(["events", i, "venue"])} />
            <button type="button" className="btn-sm danger" onClick={() => removeEvent(i)}>
              Remove event
            </button>
          </div>
        ))}
        <button type="button" className="btn-sm" onClick={addEvent} disabled={content.events.length >= 30}>
          + Add event
        </button>
      </Group>

      <Group title="Families">
        {content.family.map((f, i) => (
          <div className="item" key={i}>
            <Field label="Title" value={f.title} onChange={set(["family", i, "title"])} />
            <Field
              label="Members (one per line, like: Mr. Sharma (Father))"
              rows={4}
              value={f.members.join("\n")}
              onChange={(v) => set(["family", i, "members"])(v.split("\n"))}
            />
            {slot(i === 0 ? "familyBride" : "familyGroom", `${f.title || "Family"} photos (same order as the members above)`)}
          </div>
        ))}
      </Group>

      <Group title="Gallery">{slot("gallery", "Gallery photos")}</Group>

      <Group title="Venue">
        <Field label="Venue name" value={content.venue.name} onChange={set(["venue", "name"])} />
        <Field label="Address" value={content.venue.address} onChange={set(["venue", "address"])} />
        <Field
          label="Map search text (what Google Maps should find)"
          value={content.venue.mapQuery}
          onChange={set(["venue", "mapQuery"])}
        />
      </Group>

      <div className="savebar">
        <button className="btn-sm primary" onClick={save}>
          Save changes
        </button>
        {error && <span className="err">{error}</span>}
        {status && <span className="ok">{status}</span>}
      </div>
    </div>
  );
}

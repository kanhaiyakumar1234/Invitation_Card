import { useState } from "react";
import { api } from "../api";

export default function PhotoSlot({ slug, slot, label, photos, onChange, accept = "image/jpeg,image/png,image/webp", audio = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const single = ["hero", "ganesh", "groom", "bride", "song", "songIntro"].includes(slot);

  const upload = async (e) => {
    const files = e.target.files;
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      onChange(await api.upload(slug, slot, files));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const remove = async (id) => {
    setError("");
    try {
      onChange(await api.deletePhoto(slug, slot, id));
    } catch (err) {
      setError(err.message);
    }
  };

  const list = photos?.[slot] || [];

  return (
    <div className="slot">
      <div className="slot-head">
        <strong>{label}</strong>
        <label className={`btn-sm ${busy ? "disabled" : ""}`}>
          {busy ? "Uploading…" : single && list.length ? "Replace" : audio ? "Upload MP3" : "+ Add photos"}
          <input type="file" accept={accept} multiple={!single} onChange={upload} disabled={busy} hidden />
        </label>
      </div>
      {error && <p className="err">{error}</p>}
      <div className="slot-list">
        {list.map((p) => (
          <div className="slot-item" key={p.id}>
            {audio ? <audio controls src={p.url} /> : <img src={p.url} alt="" />}
            <button type="button" className="x" onClick={() => remove(p.id)} aria-label="Remove">
              ✕
            </button>
          </div>
        ))}
        {!list.length && <p className="muted">{audio ? "No song uploaded" : "No photos yet"}</p>}
      </div>
    </div>
  );
}

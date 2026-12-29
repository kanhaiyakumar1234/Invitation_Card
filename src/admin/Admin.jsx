import { useEffect, useState } from "react";
import { api } from "../api";
import Editor from "./Editor";
import "./admin.css";

function Login({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.login(form.username, form.password);
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel login" onSubmit={submit}>
      <h1>Admin Login</h1>
      <label className="field">
        <span>Username</span>
        <input
          autoComplete="username"
          required
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
      </label>
      <label className="field">
        <span>Password</span>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
      </label>
      {error && <p className="err">{error}</p>}
      <button className="btn-sm primary" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function Dashboard({ onLogout }) {
  const [list, setList] = useState([]);
  const [slug, setSlug] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    api
      .list()
      .then(setList)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { slug: created } = await api.create(slug.toLowerCase().trim());
      setSlug("");
      await load();
      setEditing(created);
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete invitation "${s}" and all its photos? This cannot be undone.`)) return;
    try {
      await api.remove(s);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const copy = (s) => navigator.clipboard?.writeText(`${window.location.origin}/${s}`);

  if (editing) {
    return <Editor slug={editing} onBack={() => { setEditing(null); load(); }} />;
  }

  return (
    <>
      <form className="panel row" onSubmit={create}>
        <input
          placeholder="new-link-name (e.g. rahul-priya)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          pattern="[A-Za-z0-9\-]{3,40}"
          title="3-40 characters: letters, numbers, hyphens"
          required
        />
        <button className="btn-sm primary">+ New invitation</button>
      </form>
      {error && <p className="err">{error}</p>}
      <div className="panel">
        <h2>Invitations</h2>
        {list.map((i) => (
          <div className="inv-row" key={i.slug}>
            <div>
              <strong>{i.title}</strong>
              <div className="muted">/{i.slug}</div>
            </div>
            <div className="actions">
              <button className="btn-sm primary" onClick={() => setEditing(i.slug)}>Edit</button>
              <a className="btn-sm" href={`/${i.slug}`} target="_blank" rel="noopener noreferrer">View</a>
              <button className="btn-sm" onClick={() => copy(i.slug)}>Copy link</button>
              <button className="btn-sm danger" onClick={() => remove(i.slug)}>Delete</button>
            </div>
          </div>
        ))}
        {!list.length && <p className="muted">No invitations yet.</p>}
      </div>
    </>
  );
}

export default function Admin() {
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    document.title = "Admin";
    api
      .me()
      .then((d) => setAdmin(d.admin))
      .catch(() => setAdmin(false));
  }, []);

  const logout = async () => {
    await api.logout();
    setAdmin(false);
  };

  // return to the page the visitor came from (the invitation), or the home invitation
  const goBack = () => {
    const fromHere = document.referrer && new URL(document.referrer).origin === window.location.origin;
    if (fromHere && window.history.length > 1) window.history.back();
    else window.location.href = "/";
  };

  if (admin === null) return <div className="admin"><p>Loading…</p></div>;

  return (
    <div className="admin">
      <header className="admin-top">
        <div className="admin-top-left">
          <button className="btn-sm ghost" onClick={goBack}>
            ← Back
          </button>
          <strong>Invitation Admin</strong>
        </div>
        {admin && (
          <button className="btn-sm ghost" onClick={logout}>
            Log out
          </button>
        )}
      </header>
      {admin ? <Dashboard /> : <Login onLogin={() => setAdmin(true)} />}
    </div>
  );
}

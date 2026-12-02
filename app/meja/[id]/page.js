"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import RefreshButton from "@/app/RefreshButton";

const KEY = "song_request_tokens";
const LABEL = { waiting: "Waiting", done: "Done", rejected: "Rejected" };

function getTokens() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
function saveToken(t) {
  try { localStorage.setItem(KEY, JSON.stringify([t, ...getTokens()].slice(0, 30))); } catch {}
}

export default function TablePage({ params }) {
  const table = decodeURIComponent(params.id);
  const [form, setForm] = useState({ judul: "", artis: "", nama: "", catatan: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [mine, setMine] = useState([]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function loadMine() {
    const tokens = getTokens();
    if (!tokens.length) return setMine([]);
    const { data } = await supabase.rpc("my_requests", { tokens });
    setMine(data || []);
  }

  useEffect(() => {
    loadMine();
    const t = setInterval(loadMine, 10000);
    return () => clearInterval(t);
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!form.judul.trim()) return;
    setLoading(true);
    setMsg(null);
    const token = crypto.randomUUID();
    const { error } = await supabase.from("requests").insert({
      meja: table,
      token,
      judul: form.judul.trim(),
      artis: form.artis.trim() || null,
      nama: form.nama.trim() || null,
      catatan: form.catatan.trim() || null,
    });
    setLoading(false);
    if (error) {
      setMsg({
        ok: false,
        text: error.message.includes("LIMIT")
          ? "This table has sent too many requests. Please try again in a few minutes."
          : `Failed to send. Please try again. (${error.code || ""} ${error.message})`,
      });
    } else {
      saveToken(token);
      setMsg({ ok: true, text: "Request sent! Your song is in the queue." });
      setForm({ ...form, judul: "", artis: "", catatan: "" });
      loadMine();
    }
  }

  return (
    <main className="wrap" style={{ position: "relative" }}>
      <RefreshButton onRefresh={loadMine} style={{ position: "absolute", top: 24, right: 16 }} />
      <img src="/logo.png" alt="Xiao Jiu Jia" className="logo" />
      <h1 style={{ textAlign: "center" }}>Song Request</h1>
      <p className="muted" style={{ textAlign: "center" }}>Table {table}</p>
      <form className="card" onSubmit={submit}>
        <label>Song title *</label>
        <input value={form.judul} onChange={set("judul")} maxLength={120} required />
        <label>Artist (optional)</label>
        <input value={form.artis} onChange={set("artis")} maxLength={120} />
        <label>Your name (optional)</label>
        <input value={form.nama} onChange={set("nama")} maxLength={60} />
        <label>Note (e.g. birthday shout-out)</label>
        <textarea rows={3} value={form.catatan} onChange={set("catatan")} maxLength={300} />
        <button className="full" disabled={loading}>{loading ? "Sending..." : "Send Request"}</button>
        {msg && <p className={`msg ${msg.ok ? "ok" : "bad"}`}>{msg.text}</p>}
      </form>

      {mine.length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: 18, margin: "0 0 4px" }}>My Requests</h2>
          <p className="muted" style={{ margin: "0 0 8px", fontSize: 12 }}>Updates automatically</p>
          {mine.map((r) => (
            <div key={r.token} className="mine">
              <div style={{ minWidth: 0 }}>
                <div className="lagu">{r.judul}</div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {r.artis ? r.artis + " · " : ""}
                  {new Date(r.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
              <span className={`pill ${r.status}`}>{LABEL[r.status] || r.status}</span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

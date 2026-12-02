"use client";
import { useEffect, useState } from "react";
import AdminNav from "./AdminNav";
import { toEmail } from "@/lib/username";
import { supabase } from "@/lib/supabase";

const STATUS = ["waiting", "done", "rejected"];
const LABEL = { waiting: "Waiting", done: "Done", rejected: "Rejected" };

export default function Admin() {
  const [session, setSession] = useState(undefined);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("all");
  const [selId, setSelId] = useState(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [pending, setPending] = useState(null);
  useEffect(() => setPending(null), [selId]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    load();
    const ch = supabase
      .channel("requests")
      .on("postgres_changes", { event: "*", schema: "public", table: "requests" }, load)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, [session]);

  // The list resets every day at 06:00 (bar closes after midnight).
  // Older requests stay in the database, they are just hidden here.
  function sinceSixAM() {
    const d = new Date();
    if (d.getHours() < 6) d.setDate(d.getDate() - 1);
    d.setHours(6, 0, 0, 0);
    return d;
  }

  async function load() {
    const { data } = await supabase
      .from("requests")
      .select("*")
      .gte("created_at", sinceSixAM().toISOString())
      .order("created_at", { ascending: false })
      .limit(300);
    setRows(data || []);
  }

  async function login(e) {
    e.preventDefault();
    setErr("");
    const { error } = await supabase.auth.signInWithPassword({ email: toEmail(email), password });
    if (error) setErr("Login failed: " + error.message);
  }

  async function changeStatus(id, status) {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    await supabase.from("requests").update({ status }).eq("id", id);
  }

  async function remove(id) {
    await supabase.from("requests").delete().eq("id", id);
    setConfirmDel(false);
    setSelId(null);
    load();
  }

  if (session === undefined) return <main className="wrap">Loading...</main>;

  if (!session)
    return (
      <main className="wrap">
        <img src="/logo.png" alt="Xiao Jiu Jia" className="logo" />
        <h1 style={{ textAlign: "center" }}>Admin Login</h1>
        <form className="card" onSubmit={login}>
          <label>Username or email</label>
          <input type="text" autoCapitalize="none" autoCorrect="off" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="full">Log in</button>
          {err && <p className="msg bad">{err}</p>}
        </form>
      </main>
    );

  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  const sel = rows.find((r) => r.id === selId);
  const cur = pending || sel?.status;
  const time = (d) => new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const count = (s) => rows.filter((r) => r.status === s).length;

  return (
    <main className="wrap wide withnav">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row">
          <img src="/logo.png" alt="Xiao Jiu Jia" style={{ height: 56 }} />
          <div>
          <h1>Song Requests</h1>
          <p className="muted">
            {count("waiting")} waiting · {count("done")} done · {count("rejected")} rejected · since 06:00
          </p>
          </div>
        </div>
      </div>
      <AdminNav onRefresh={load} />

      <div className="card">
        <div className="row" style={{ marginBottom: 12 }}>
          {["all", ...STATUS].map((s) => (
            <button key={s} className="ghost" style={filter === s ? { borderColor: "var(--accent)", color: "var(--accent)" } : {}} onClick={() => setFilter(s)}>
              {s === "all" ? "All" : LABEL[s]}
            </button>
          ))}
        </div>
        <div className="reqlist">
          {shown.map((r) => (
            <button key={r.id} className="reqrow" onClick={() => setSelId(r.id)}>
              <span className="reqtime">{time(r.created_at)}</span>
              <span className="reqtable">T{r.meja}</span>
              <span className="reqsong">{r.judul}</span>
              <span className={`dot ${r.status}`} title={LABEL[r.status]} />
            </button>
          ))}
          {!shown.length && <p className="muted">No requests yet.</p>}
        </div>
      </div>

      {sel && (
        <div className="modalbg" onClick={() => setSelId(null)}>
          <div className="card modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modalx" onClick={() => setSelId(null)}>×</button>
            <h2 className="cardtitle" style={{ fontSize: 22, paddingRight: 30 }}>{sel.judul}</h2>
            <dl className="detail">
              <dt>Artist</dt><dd>{sel.artis || "-"}</dd>
              <dt>Table</dt><dd>{sel.meja}</dd>
              <dt>Time</dt><dd>{time(sel.created_at)} · {new Date(sel.created_at).toLocaleDateString("en-GB")}</dd>
              <dt>Name</dt><dd>{sel.nama || "-"}</dd>
              <dt>Note</dt><dd>{sel.catatan || "-"}</dd>
            </dl>
            <label>Status</label>
            <div className="statusbtns">
              {STATUS.map((s) => (
                <button key={s} type="button" className={`ghost ${cur === s ? "on " + s : ""}`} onClick={() => setPending(s)}>
                  {LABEL[s]}
                </button>
              ))}
            </div>
            <div className="applyrow">
              <button type="button" className="trash" title="Delete request" aria-label="Delete request" onClick={() => setConfirmDel(true)}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                </svg>
              </button>
              <button type="button" style={{ flex: 1 }} disabled={cur === sel.status} onClick={() => { changeStatus(sel.id, cur); setSelId(null); }}>
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {sel && confirmDel && (
        <div className="modalbg" style={{ zIndex: 60 }} onClick={() => setConfirmDel(false)}>
          <div className="card modal" style={{ maxWidth: 340, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <h2 className="cardtitle">Delete this request?</h2>
            <p className="muted" style={{ margin: "6px 0 0" }}>
              “{sel.judul}” from Table {sel.meja} will be permanently deleted.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 20 }}>
              <button type="button" className="ghost" style={{ padding: 12, fontSize: 15 }} onClick={() => setConfirmDel(false)}>Cancel</button>
              <button type="button" style={{ background: "var(--bad)", color: "#fff", boxShadow: "none" }} onClick={() => remove(sel.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

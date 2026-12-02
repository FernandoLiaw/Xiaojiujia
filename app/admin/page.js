"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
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

  async function load() {
    const { data } = await supabase
      .from("requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    setRows(data || []);
  }

  async function login(e) {
    e.preventDefault();
    setErr("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErr("Login failed: " + error.message);
  }

  async function changeStatus(id, status) {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    await supabase.from("requests").update({ status }).eq("id", id);
  }

  async function remove(id) {
    if (!confirm("Delete this request?")) return;
    await supabase.from("requests").delete().eq("id", id);
    load();
  }

  if (session === undefined) return <main className="wrap">Loading...</main>;

  if (!session)
    return (
      <main className="wrap">
        <img src="/logo.png" alt="Xiao Jiu Jia" className="logo" />
        <h1 style={{ textAlign: "center" }}>Admin Login</h1>
        <form className="card" onSubmit={login}>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="full">Log in</button>
          {err && <p className="msg bad">{err}</p>}
        </form>
      </main>
    );

  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  const count = (s) => rows.filter((r) => r.status === s).length;

  return (
    <main className="wrap wide">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row">
          <img src="/logo.png" alt="Xiao Jiu Jia" style={{ height: 56 }} />
          <div>
          <h1>Song Requests</h1>
          <p className="muted">
            {count("waiting")} waiting · {count("done")} done · {count("rejected")} rejected · live updates
          </p>
          </div>
        </div>
        <div className="row">
          <Link href="/admin/qr"><button className="ghost">Table QR</button></Link>
          <button className="ghost" onClick={() => supabase.auth.signOut()}>Log out</button>
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ marginBottom: 12 }}>
          {["all", ...STATUS].map((s) => (
            <button key={s} className="ghost" style={filter === s ? { borderColor: "var(--accent)", color: "var(--accent)" } : {}} onClick={() => setFilter(s)}>
              {s === "all" ? "All" : LABEL[s]}
            </button>
          ))}
        </div>
        <div className="tablewrap">
          <table>
            <thead>
              <tr><th>Time</th><th>Table</th><th>Song</th><th>Artist</th><th>Name</th><th>Note</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td data-label="Time">{new Date(r.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} <span className="muted" style={{ fontSize: 11 }}>{new Date(r.created_at).toLocaleDateString("en-GB")}</span></td>
                  <td data-label="Table"><b>{r.meja}</b></td>
                  <td data-label="Song" className="lagu">{r.judul}</td>
                  <td data-label="Artist">{r.artis || "-"}</td>
                  <td data-label="Name">{r.nama || "-"}</td>
                  <td data-label="Note">{r.catatan || "-"}</td>
                  <td data-label="Status">
                    <select value={r.status} onChange={(e) => changeStatus(r.id, e.target.value)} style={{ padding: 6, fontSize: 13, width: "auto" }}>
                      {STATUS.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
                    </select>
                  </td>
                  <td data-label=""><button className="ghost" onClick={() => remove(r.id)}>Delete</button></td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={8} className="muted">No requests yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

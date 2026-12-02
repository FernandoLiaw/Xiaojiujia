"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const STATUS = ["menunggu", "diputar", "ditolak"];

export default function Admin() {
  const [session, setSession] = useState(undefined);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("semua");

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
    if (error) setErr("Login gagal: " + error.message);
  }

  async function ubahStatus(id, status) {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    await supabase.from("requests").update({ status }).eq("id", id);
  }

  async function hapus(id) {
    if (!confirm("Hapus request ini?")) return;
    await supabase.from("requests").delete().eq("id", id);
    load();
  }

  if (session === undefined) return <main className="wrap">Memuat...</main>;

  if (!session)
    return (
      <main className="wrap">
        <h1>Login Admin</h1>
        <form className="card" onSubmit={login}>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="full">Masuk</button>
          {err && <p className="msg bad">{err}</p>}
        </form>
      </main>
    );

  const shown = filter === "semua" ? rows : rows.filter((r) => r.status === filter);
  const count = (s) => rows.filter((r) => r.status === s).length;

  return (
    <main className="wrap wide">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>Request Lagu</h1>
          <p className="muted">
            {count("menunggu")} menunggu · {count("diputar")} diputar · {count("ditolak")} ditolak · update otomatis
          </p>
        </div>
        <div className="row">
          <Link href="/admin/qr"><button className="ghost">QR Meja</button></Link>
          <button className="ghost" onClick={() => supabase.auth.signOut()}>Keluar</button>
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ marginBottom: 12 }}>
          {["semua", ...STATUS].map((s) => (
            <button key={s} className="ghost" style={filter === s ? { borderColor: "var(--accent)", color: "var(--accent)" } : {}} onClick={() => setFilter(s)}>
              {s}
            </button>
          ))}
        </div>
        <div className="tablewrap">
          <table>
            <thead>
              <tr><th>Waktu</th><th>Meja</th><th>Lagu</th><th>Artis</th><th>Nama</th><th>Catatan</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}<div className="muted" style={{ fontSize: 11 }}>{new Date(r.created_at).toLocaleDateString("id-ID")}</div></td>
                  <td><b>{r.meja}</b></td>
                  <td>{r.judul}</td>
                  <td>{r.artis || "-"}</td>
                  <td>{r.nama || "-"}</td>
                  <td style={{ maxWidth: 220 }}>{r.catatan || "-"}</td>
                  <td>
                    <select value={r.status} onChange={(e) => ubahStatus(r.id, e.target.value)} style={{ padding: 6, fontSize: 13 }}>
                      {STATUS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td><button className="ghost" onClick={() => hapus(r.id)}>Hapus</button></td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={8} className="muted">Belum ada request.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

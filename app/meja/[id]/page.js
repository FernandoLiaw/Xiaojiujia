"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function MejaPage({ params }) {
  const meja = decodeURIComponent(params.id);
  const [form, setForm] = useState({ judul: "", artis: "", nama: "", catatan: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function kirim(e) {
    e.preventDefault();
    if (!form.judul.trim()) return;
    setLoading(true);
    setMsg(null);
    const { error } = await supabase.from("requests").insert({
      meja,
      judul: form.judul.trim(),
      artis: form.artis.trim() || null,
      nama: form.nama.trim() || null,
      catatan: form.catatan.trim() || null,
    });
    setLoading(false);
    if (error) {
      setMsg({
        ok: false,
        text: error.message.includes("BATAS")
          ? "Meja ini sudah terlalu banyak request. Coba lagi beberapa menit lagi."
          : `Gagal mengirim. Coba lagi. (${error.code || ""} ${error.message})`,
      });
    } else {
      setMsg({ ok: true, text: "Request terkirim! Lagu kamu masuk antrean." });
      setForm({ ...form, judul: "", artis: "", catatan: "" });
    }
  }

  return (
    <main className="wrap">
      <h1>🎵 Request Lagu</h1>
      <p className="muted">Meja {meja}</p>
      <form className="card" onSubmit={kirim}>
        <label>Judul lagu *</label>
        <input value={form.judul} onChange={set("judul")} maxLength={120} required />
        <label>Artis / penyanyi</label>
        <input value={form.artis} onChange={set("artis")} maxLength={120} />
        <label>Nama kamu (opsional)</label>
        <input value={form.nama} onChange={set("nama")} maxLength={60} />
        <label>Catatan (misal: ucapan ulang tahun)</label>
        <textarea rows={3} value={form.catatan} onChange={set("catatan")} maxLength={300} />
        <button className="full" disabled={loading}>{loading ? "Mengirim..." : "Kirim Request"}</button>
        {msg && <p className={`msg ${msg.ok ? "ok" : "bad"}`}>{msg.text}</p>}
      </form>
    </main>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import AdminNav from "../AdminNav";

const LABEL = { waiting: "Waiting", done: "Done", rejected: "Rejected" };
const DAYS = 30;

// A business day runs 06:00 -> 06:00 next day.
// Shifting the time back 6 hours gives the date the night "belongs" to.
function dayKey(iso) {
  const d = new Date(new Date(iso).getTime() - 6 * 3600 * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function dayTitle(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
}
function nextDate(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d + 1).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}
const time = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export default function History() {
  const router = useRouter();
  const [days, setDays] = useState(null);
  const [open, setOpen] = useState(null);
  const [filter, setFilter] = useState("notdone");

  async function load() {
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) return router.replace("/admin");
    const since = new Date(Date.now() - DAYS * 24 * 3600 * 1000).toISOString();
    const { data } = await supabase
      .from("requests")
      .select("*")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(5000);
    const map = {};
    for (const r of data || []) (map[dayKey(r.created_at)] ||= []).push(r);
    setDays(Object.entries(map).map(([key, rows]) => ({ key, rows })));
  }

  useEffect(() => { load(); }, []);

  const sel = days?.find((d) => d.key === open);
  const shown = !sel ? [] : sel.rows.filter((r) =>
    filter === "all" ? true : filter === "notdone" ? r.status !== "done" : r.status === filter);

  return (
    <main className="wrap withnav">
      <div className="row">
        <img src="/logo.png" alt="Xiao Jiu Jia" style={{ height: 56 }} />
        <div>
          <h1>History</h1>
          <p className="muted" style={{ margin: 0 }}>Per night, 06:00 – 06:00 · last {DAYS} days</p>
        </div>
      </div>

      {days === null && <p className="muted">Loading...</p>}
      {days?.length === 0 && <div className="card muted">No requests yet.</div>}

      <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
        {days?.map(({ key, rows }) => {
          const c = (s) => rows.filter((r) => r.status === s).length;
          const notDone = rows.length - c("done");
          return (
            <button key={key} className="daycard" onClick={() => { setFilter("notdone"); setOpen(key); }}>
              <div className="dayhead">
                <div>
                  <div className="daytitle">{dayTitle(key)}</div>
                  <div className="muted" style={{ fontSize: 12 }}>06:00 – 06:00 ({nextDate(key)})</div>
                </div>
                <div className={`notdone ${notDone ? "" : "zero"}`}>
                  <b>{notDone}</b>
                  <span>not done</span>
                </div>
              </div>
              <div className="daystats">
                <span>{rows.length} total</span>
                <span className="s-done">{c("done")} done</span>
                <span className="s-waiting">{c("waiting")} waiting</span>
                <span className="s-rejected">{c("rejected")} rejected</span>
              </div>
            </button>
          );
        })}
      </div>

      {sel && (
        <div className="modalbg" onClick={() => setOpen(null)}>
          <div className="card modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modalx" onClick={() => setOpen(null)}>×</button>
            <h2 className="cardtitle" style={{ paddingRight: 30 }}>{dayTitle(sel.key)}</h2>
            <p className="muted" style={{ margin: "0 0 12px", fontSize: 13 }}>06:00 – 06:00 ({nextDate(sel.key)})</p>
            <div className="row" style={{ marginBottom: 12 }}>
              {[["notdone", "Not done"], ["all", "All"], ["done", "Done"], ["rejected", "Rejected"]].map(([k, l]) => (
                <button key={k} className="ghost" style={filter === k ? { borderColor: "var(--accent)", color: "var(--accent)" } : {}} onClick={() => setFilter(k)}>{l}</button>
              ))}
            </div>
            <div className="reqlist">
              {shown.map((r) => (
                <div key={r.id} className="reqrow" style={{ cursor: "default" }}>
                  <span className="reqtime">{time(r.created_at)}</span>
                  <span className="reqtable">T{r.meja}</span>
                  <span className="reqsong">{r.judul}{r.artis ? <span className="muted" style={{ fontWeight: 400, fontSize: 13 }}> · {r.artis}</span> : null}</span>
                  <span className={`pill ${r.status}`}>{LABEL[r.status]}</span>
                </div>
              ))}
              {!shown.length && <p className="muted">{filter === "notdone" ? "Every song was played." : "No requests here."}</p>}
            </div>
          </div>
        </div>
      )}

      <AdminNav onRefresh={load} />
    </main>
  );
}

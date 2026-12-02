"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import AdminNav from "../AdminNav";
import { toEmail, displayName } from "@/lib/username";

export default function Profile() {
  const [session, setSession] = useState(undefined);
  const router = useRouter();

  const [pw, setPw] = useState({ a: "", b: "" });
  const [pwMsg, setPwMsg] = useState(null);
  const [pwBusy, setPwBusy] = useState(false);

  const [nu, setNu] = useState({ email: "", password: "" });
  const [nuMsg, setNuMsg] = useState(null);
  const [nuBusy, setNuBusy] = useState(false);
  const [open, setOpen] = useState(null);
  const [installEvt, setInstallEvt] = useState(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) setInstalled(true);
    const h = (e) => { e.preventDefault(); setInstallEvt(e); };
    window.addEventListener("beforeinstallprompt", h);
    window.addEventListener("appinstalled", () => setInstalled(true));
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  async function downloadApp() {
    if (installEvt) {
      installEvt.prompt();
      const { outcome } = await installEvt.userChoice;
      if (outcome === "accepted") setInstalled(true);
      setInstallEvt(null);
    } else {
      setOpen("app");
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/admin");
      else setSession(data.session);
    });
  }, []);

  async function changePassword(e) {
    e.preventDefault();
    setPwMsg(null);
    if (pw.a.length < 8) return setPwMsg({ ok: false, text: "Password must be at least 8 characters." });
    if (pw.a !== pw.b) return setPwMsg({ ok: false, text: "Passwords do not match." });
    setPwBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw.a });
    setPwBusy(false);
    if (error) setPwMsg({ ok: false, text: error.message });
    else {
      setPw({ a: "", b: "" });
      setPwMsg({ ok: true, text: "Password updated." });
    }
  }

  async function createAccount(e) {
    e.preventDefault();
    setNuMsg(null);
    if (nu.password.length < 8) return setNuMsg({ ok: false, text: "Password must be at least 8 characters." });
    setNuBusy(true);
    const { data } = await supabase.auth.getSession();
    const res = await fetch("/api/create-user", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
      body: JSON.stringify({ email: toEmail(nu.email), password: nu.password }),
    });
    const out = await res.json().catch(() => ({}));
    setNuBusy(false);
    if (!res.ok) setNuMsg({ ok: false, text: out.error || "Failed to create account." });
    else {
      setNu({ email: "", password: "" });
      setNuMsg({ ok: true, text: `Account created: ${displayName(out.email)}` });
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin");
  }

  if (!session) return <main className="wrap">Loading...</main>;

  return (
    <main className="wrap withnav">
      <img src="/logo.png" alt="Xiao Jiu Jia" className="logo" />
      <h1 style={{ textAlign: "center" }}>Profile</h1>

      <div className="card">
        <label style={{ marginTop: 0 }}>Logged in as</label>
        <div style={{ fontSize: 17, wordBreak: "break-all" }}>{displayName(session.user.email)}</div>
      </div>

      <div className="card" style={{ display: "grid", gap: 10 }}>
        <button onClick={downloadApp} disabled={installed} style={{ width: "100%", letterSpacing: ".08em" }}>
          {installed ? "APP INSTALLED ✓" : "DOWNLOAD"}
        </button>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <button className="menubtn center" onClick={() => { setPwMsg(null); setOpen("pw"); }}>Change Password</button>
          <button className="menubtn center" onClick={() => { setNuMsg(null); setOpen("nu"); }}>Create Account</button>
        </div>
      </div>

      {open === "app" && (
        <div className="modalbg" onClick={() => setOpen(null)}>
          <div className="card modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modalx" onClick={() => setOpen(null)}>×</button>
            <h2 className="cardtitle">Download App</h2>
            <p className="muted" style={{ marginTop: 4 }}>Add this admin page to your home screen to open it like an app.</p>
            <label>iPhone / iPad (Safari)</label>
            <ol className="steps">
              <li>Tap the <b>Share</b> button (square with arrow up)</li>
              <li>Choose <b>Add to Home Screen</b></li>
              <li>Tap <b>Add</b></li>
            </ol>
            <label>Android (Chrome)</label>
            <ol className="steps">
              <li>Tap the <b>⋮</b> menu at the top right</li>
              <li>Choose <b>Install app</b> or <b>Add to Home screen</b></li>
            </ol>
            <label>Computer (Chrome / Edge)</label>
            <ol className="steps">
              <li>Click the <b>install icon</b> in the address bar</li>
            </ol>
          </div>
        </div>
      )}

      {open === "pw" && (
      <div className="modalbg" onClick={() => setOpen(null)}>
      <form className="card modal" onSubmit={changePassword} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modalx" onClick={() => setOpen(null)}>×</button>
        <h2 className="cardtitle">Change Password</h2>
        <label>New password</label>
        <input type="password" autoComplete="new-password" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} required />
        <label>Confirm new password</label>
        <input type="password" autoComplete="new-password" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} required />
        <button className="full" disabled={pwBusy}>{pwBusy ? "Saving..." : "Update Password"}</button>
        {pwMsg && <p className={`msg ${pwMsg.ok ? "ok" : "bad"}`}>{pwMsg.text}</p>}
      </form>
      </div>
      )}

      {open === "nu" && (
      <div className="modalbg" onClick={() => setOpen(null)}>
      <form className="card modal" onSubmit={createAccount} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modalx" onClick={() => setOpen(null)}>×</button>
        <h2 className="cardtitle">Create New Account</h2>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>The new account can log in to this admin page.</p>
        <label>Username or email</label>
        <input type="text" autoCapitalize="none" autoCorrect="off" autoComplete="off" pattern="[A-Za-z0-9._@+\-]+" title="Letters, numbers, dot, dash or underscore only" value={nu.email} onChange={(e) => setNu({ ...nu, email: e.target.value })} required />
        <label>Password</label>
        <input type="password" autoComplete="new-password" value={nu.password} onChange={(e) => setNu({ ...nu, password: e.target.value })} required />
        <button className="full" disabled={nuBusy}>{nuBusy ? "Creating..." : "Create Account"}</button>
        {nuMsg && <p className={`msg ${nuMsg.ok ? "ok" : "bad"}`}>{nuMsg.text}</p>}
      </form>
      </div>
      )}

      <button className="full ghost" style={{ padding: 12, fontSize: 15 }} onClick={logout}>Log out</button>
      <AdminNav />
    </main>
  );
}

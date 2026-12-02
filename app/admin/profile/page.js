"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import AdminNav from "../AdminNav";

export default function Profile() {
  const [session, setSession] = useState(undefined);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/admin");
      else setSession(data.session);
    });
  }, []);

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
        <div style={{ fontSize: 17, wordBreak: "break-all" }}>{session.user.email}</div>
        <button className="full" onClick={logout}>Log out</button>
      </div>
      <AdminNav />
    </main>
  );
}

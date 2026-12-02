"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";

export default function QrPage() {
  const [jumlah, setJumlah] = useState(10);
  const [base, setBase] = useState("");
  const [codes, setCodes] = useState([]);

  // Locked to the production domain so printed QR codes never change.
  useEffect(() => setBase("https://xiaojiujia.vercel.app"), []);

  useEffect(() => {
    if (!base) return;
    const n = Math.min(Math.max(parseInt(jumlah) || 0, 0), 100);
    Promise.all(
      Array.from({ length: n }, async (_, i) => {
        const url = `${base}/meja/${i + 1}`;
        return { meja: i + 1, url, img: await QRCode.toDataURL(url, { width: 400, margin: 1 }) };
      })
    ).then(setCodes);
  }, [jumlah, base]);

  return (
    <main className="wrap wide">
      <div className="noprint">
        <Link href="/admin" className="muted">← Back</Link>
        <div className="row" style={{ marginTop: 12 }}>
          <img src="/logo.png" alt="Xiao Jiu Jia" style={{ height: 56 }} />
          <h1>Table QR Codes</h1>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <label style={{ margin: 0 }}>Number of tables</label>
          <input type="number" min={1} max={100} value={jumlah} onChange={(e) => setJumlah(e.target.value)} style={{ width: 100 }} />
          <button onClick={() => window.print()}>Print</button>
        </div>
      </div>
      <div className="qrgrid">
        {codes.map((c) => (
          <div className="qr" key={c.meja}>
            <img src={c.img} alt={`QR table ${c.meja}`} />
            <div style={{ fontWeight: 800, fontSize: 22 }}>TABLE {c.meja}</div>
            <div style={{ fontSize: 13 }}>Scan to request a song</div>
          </div>
        ))}
      </div>
    </main>
  );
}

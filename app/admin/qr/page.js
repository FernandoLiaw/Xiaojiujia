"use client";
import { useEffect, useState } from "react";
import AdminNav from "../AdminNav";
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

  // Draws the card (QR + "TABLE n" + caption) on a canvas and saves it as PNG.
  async function downloadCard(c) {
    const qrImg = new Image();
    qrImg.src = await QRCode.toDataURL(c.url, { width: 1000, margin: 2 });
    await qrImg.decode();
    const W = 1000, H = 1240;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    g.drawImage(qrImg, 0, 0, W, W);
    g.fillStyle = "#111"; g.textAlign = "center";
    g.font = "800 96px system-ui, sans-serif";
    g.fillText(`TABLE ${c.meja}`, W / 2, W + 110);
    g.font = "400 46px system-ui, sans-serif";
    g.fillText("Scan to request a song", W / 2, W + 185);
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = `QR-Table-${c.meja}.png`;
    a.click();
  }

  return (
    <main className="wrap wide withnav">
      <div className="noprint">
        <div className="row">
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
            <button className="qrdl noprint" onClick={() => downloadCard(c)}>Download</button>
          </div>
        ))}
      </div>
      <AdminNav />
    </main>
  );
}

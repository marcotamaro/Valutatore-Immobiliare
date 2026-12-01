import { useEffect, useRef, useState } from "react";
import { caricaImmagine } from "./immagini";

// Finestra per centrare la foto profilo nel cerchio: si trascina la foto e si regola lo zoom.
// La foto si salva già ritagliata, quadrata (400×400), così risulta centrata ovunque compaia.
const S = 260;   // lato dell'area di ritaglio sullo schermo
const OUT = 400; // lato della foto salvata

export default function FotoCerchio({ src, accent = "#1a3a5c", onAnnulla, onConferma }) {
  const [img, setImg] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // angolo in alto a sinistra della foto nell'area
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);
  const annullaRef = useRef(onAnnulla); annullaRef.current = onAnnulla;

  useEffect(() => {
    let vivo = true;
    caricaImmagine(src).then((i) => {
      if (!vivo) return;
      const b = S / Math.min(i.naturalWidth, i.naturalHeight);
      setImg(i); setZoom(1);
      setPos({ x: (S - i.naturalWidth * b) / 2, y: (S - i.naturalHeight * b) / 2 });
    }).catch(() => annullaRef.current && annullaRef.current());
    return () => { vivo = false; };
  }, [src]);

  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape" && annullaRef.current) annullaRef.current(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const w = img ? img.naturalWidth : 1, h = img ? img.naturalHeight : 1;
  const base = S / Math.min(w, h);
  const scala = base * zoom, dw = w * scala, dh = h * scala;
  // la foto deve sempre coprire tutta l'area
  const limita = (p, lw, lh) => ({ x: Math.min(0, Math.max(S - lw, p.x)), y: Math.min(0, Math.max(S - lh, p.y)) });

  const cambiaZoom = (z) => {
    const s2 = base * z, cx = (S / 2 - pos.x) / scala, cy = (S / 2 - pos.y) / scala; // il centro resta fermo
    setZoom(z);
    setPos(limita({ x: S / 2 - cx * s2, y: S / 2 - cy * s2 }, w * s2, h * s2));
  };

  const onDown = (e) => {
    if (!img || e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
    setDragging(true);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    setPos(limita({ x: d.px + e.clientX - d.x, y: d.py + e.clientY - d.y }, dw, dh));
  };
  const onUp = () => { drag.current = null; setDragging(false); };

  const conferma = () => {
    if (!img) return;
    const c = document.createElement("canvas");
    c.width = c.height = OUT;
    const k = OUT / S, ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, OUT, OUT);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, pos.x * k, pos.y * k, dw * k, dh * k);
    onConferma(c.toDataURL("image/jpeg", 0.9));
  };

  const btn = { padding: "10px 18px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" };

  return (
    <div onClick={onAnnulla} style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(15,25,40,0.55)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 14, padding: "22px 24px", width: 320, maxWidth: "100%", boxShadow: "0 12px 40px rgba(0,0,0,0.25)", fontFamily: "'DM Sans', sans-serif", textAlign: "center" }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: accent, marginBottom: 4 }}>Centra la foto</div>
        <div style={{ fontSize: 12, color: "#888", lineHeight: 1.5, marginBottom: 14 }}>Trascina la foto per mettere il viso al centro del cerchio; con il cursore la ingrandisci.</div>
        <div
          className="foto-cerchio"
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          style={{ position: "relative", width: S, height: S, margin: "0 auto", overflow: "hidden", borderRadius: 10, background: "#eee", cursor: dragging ? "grabbing" : "grab", touchAction: "none", userSelect: "none" }}
        >
          {img && <img src={src} alt="" draggable={false} style={{ position: "absolute", left: pos.x, top: pos.y, width: dw, height: dh, maxWidth: "none", pointerEvents: "none" }} />}
          <div style={{ position: "absolute", top: 0, left: 0, width: S, height: S, borderRadius: "50%", boxShadow: "0 0 0 400px rgba(0,0,0,0.5)", border: "2px solid rgba(255,255,255,0.9)", boxSizing: "border-box", pointerEvents: "none" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "16px 4px 18px", color: "#999", fontSize: 16 }}>
          <span>−</span>
          <input aria-label="Zoom" type="range" min="1" max="4" step="0.01" value={zoom} disabled={!img} onChange={(e) => cambiaZoom(Number(e.target.value))} style={{ flex: 1, accentColor: accent }} />
          <span>+</span>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button type="button" onClick={onAnnulla} style={{ ...btn, border: "1.5px solid #d8dce6", background: "#f8f9fc", color: "#666" }}>Annulla</button>
          <button type="button" onClick={conferma} disabled={!img} style={{ ...btn, border: "none", background: accent, color: "#fff", opacity: img ? 1 : 0.5 }}>Usa questa foto</button>
        </div>
      </div>
    </div>
  );
}

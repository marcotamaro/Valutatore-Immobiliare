// Utilità per le immagini caricate dall'utente

const leggiFile = (file) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = (ev) => resolve(ev.target.result);
  r.onerror = reject;
  r.readAsDataURL(file);
});

export const caricaImmagine = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = src;
});

// Riduce l'immagine (lato lungo al massimo `max` px) e la salva in JPEG: file più leggeri da archiviare
export async function ridimensionaImmagine(file, max = 2000, qualita = 0.86) {
  const src = await leggiFile(file);
  const img = await caricaImmagine(src);
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * k);
  c.height = Math.round(img.naturalHeight * k);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff"; // eventuali parti trasparenti diventano bianche
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", qualita);
}

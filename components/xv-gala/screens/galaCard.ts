'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { fetchEventImages } from '../../../hooks/useEventImages';
import { eventDate, honoreeName, romanDate } from '../../xv/format';
import { italiana, josefin } from '../fonts';
import { GALA_COPY } from '../copy';

// Spec 38 — tarjeta QR del álbum de Gala (PNG 1200 × 1600, 15 × 20 cm). Composición de las pantallas
// aprobadas (scratchpad/xvgs, "QR del álbum") pero en MARFIL con detalles esmeralda y dorado mate
// (decisión del usuario: el esmeralda completo gasta mucha tinta al imprimir).

const W = 1200;
const H = 1600;
const CQ = W / 100;
const IVORY = '#F2ECE0';
const EMERALD = '#10302A';
const INK = '#15201D';
const GOLD = '#A98B52';
const GOLD_INK = '#8A6A2E';
const MUTED = '#5E6B66';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number) {
  const s = ctx as unknown as { letterSpacing?: string };
  const ok = typeof s.letterSpacing === 'string';
  if (ok) s.letterSpacing = `${px}px`;
  ctx.fillText(text, x, y);
  if (ok) s.letterSpacing = '0px';
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = fill;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
}

function fan(ctx: CanvasRenderingContext2D, cx: number, baseY: number, w: number) {
  const s = w / 88;
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  for (const r of [40, 28, 16]) {
    ctx.beginPath();
    ctx.arc(cx, baseY, r * s, Math.PI, 0);
    ctx.stroke();
  }
  const rays: [number, number][] = [[0, -40], [-28.3, -28.3], [28.3, -28.3], [-37, -15.3], [37, -15.3], [-15.3, -37], [15.3, -37]];
  ctx.beginPath();
  rays.forEach(([dx, dy]) => {
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx + dx * s, baseY + dy * s);
  });
  ctx.stroke();
  ctx.restore();
}

function archPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderGalaQrPng(wedding: Partial<WeddingData> & { id: string }, url: string, lang: 'es' | 'en'): Promise<Blob> {
  const c = GALA_COPY[lang].card;
  const display = italiana.style.fontFamily;
  const sans = josefin.style.fontFamily;
  if (document.fonts) {
    await Promise.all([`400 138px ${display}`, `400 28px ${sans}`, `300 26px ${sans}`].map((f) => document.fonts.load(f).catch(() => undefined)));
  }
  const QRCode = (await import('qrcode')).default;
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, { width: 360, margin: 0, errorCorrectionLevel: 'M', color: { dark: EMERALD, light: '#FFFFFF' } });
  const images = await fetchEventImages(wedding.id);
  const photo = images.slots.card ? await loadImage(images.slots.card) : null;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = IVORY;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Marco doble con diamantes arriba y abajo
  const f1 = 3.4 * CQ;
  const f2 = 4.8 * CQ;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.strokeRect(f1, f1, W - f1 * 2, H - f1 * 2);
  ctx.globalAlpha = 0.55;
  ctx.strokeRect(f2, f2, W - f2 * 2, H - f2 * 2);
  ctx.globalAlpha = 1;
  diamond(ctx, W / 2, f1, 0.9 * CQ, GOLD);
  diamond(ctx, W / 2, H - f1, 0.9 * CQ, GOLD);

  const cx = W / 2;
  let y = 9 * CQ;
  fan(ctx, cx, y + 6.5 * CQ, 13 * CQ);
  y += 6.5 * CQ + 2.4 * CQ + 2.3 * CQ;
  ctx.fillStyle = GOLD_INK;
  ctx.font = `400 ${Math.round(2.3 * CQ)}px ${sans}`;
  spaced(ctx, c.eyebrow.toUpperCase(), cx, y, Math.round(2.3 * CQ * 0.34));

  // Nombre
  const name = honoreeName(wedding).toUpperCase();
  let nameSize = 11.5 * CQ;
  ctx.font = `400 ${nameSize}px ${display}`;
  while (ctx.measureText(name).width + name.length * nameSize * 0.06 > W - 18 * CQ && nameSize > 50) {
    nameSize -= 4;
    ctx.font = `400 ${nameSize}px ${display}`;
  }
  y += 1.4 * CQ + nameSize;
  ctx.fillStyle = EMERALD;
  spaced(ctx, name, cx, y, Math.round(nameSize * 0.06));

  // Divisor con gema
  y += 2.4 * CQ + CQ;
  const dw = 44 * CQ;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - dw / 2, y);
  ctx.lineTo(cx - 3 * CQ, y);
  ctx.moveTo(cx + 3 * CQ, y);
  ctx.lineTo(cx + dw / 2, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, y - CQ);
  ctx.lineTo(cx + CQ, y);
  ctx.lineTo(cx, y + CQ);
  ctx.lineTo(cx - CQ, y);
  ctx.closePath();
  ctx.stroke();

  // Arco con foto + QR
  y += 6 * CQ;
  const colW = 30 * CQ;
  const gap = 5 * CQ;
  const rowX = cx - (colW * 2 + gap) / 2;
  const archH = 38 * CQ;
  const qrBox = colW;
  const rowH = Math.max(archH, qrBox);
  if (photo) {
    const ax = rowX;
    const ay = y + (rowH - archH) / 2;
    ctx.strokeStyle = GOLD;
    archPath(ctx, ax, ay, colW, archH);
    ctx.stroke();
    const pad = 1.2 * CQ;
    ctx.save();
    archPath(ctx, ax + pad, ay + pad, colW - pad * 2, archH - pad * 2);
    ctx.clip();
    const w = colW - pad * 2;
    const h = archH - pad * 2;
    const scale = Math.max(w / photo.width, h / photo.height);
    const sw = w / scale;
    const sh = h / scale;
    ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) * 0.3, sw, sh, ax + pad, ay + pad, w, h);
    ctx.restore();
  }
  const qx = photo ? rowX + colW + gap : cx - qrBox / 2;
  const qy = y + (rowH - qrBox) / 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qx, qy, qrBox, qrBox);
  ctx.strokeStyle = GOLD;
  ctx.strokeRect(qx + 1, qy + 1, qrBox - 2, qrBox - 2);
  const qp = 2.4 * CQ;
  ctx.drawImage(qrCanvas, qx + qp, qy + qp, qrBox - qp * 2, qrBox - qp * 2);
  y += rowH;

  // Frase y pasos
  y += 6 * CQ;
  ctx.fillStyle = INK;
  ctx.font = `400 ${Math.round(5 * CQ)}px ${display}`;
  const lineRows = wrap(ctx, c.line, W - 24 * CQ);
  lineRows.forEach((l, i) => ctx.fillText(l, cx, y + i * 5.8 * CQ));
  // Los pasos empiezan debajo de la última línea de la frase (puede ocupar una o dos).
  y += (lineRows.length - 1) * 5.8 * CQ + 4.4 * CQ + 4.2 * CQ;
  const colStep = (W - 18 * CQ) / 3;
  c.steps.forEach((step, i) => {
    const sx = 9 * CQ + colStep * i + colStep / 2;
    ctx.fillStyle = GOLD_INK;
    ctx.font = `400 ${Math.round(4.2 * CQ)}px ${display}`;
    ctx.fillText(['I', 'II', 'III'][i], sx, y);
    ctx.fillStyle = MUTED;
    ctx.font = `300 ${Math.round(2.15 * CQ)}px ${sans}`;
    wrap(ctx, step, colStep - 3 * CQ).forEach((l, j) => ctx.fillText(l, sx, y + 3.4 * CQ + j * 2.9 * CQ));
  });

  // Pie con la fecha en números romanos
  const date = eventDate(wedding);
  if (date) {
    ctx.fillStyle = MUTED;
    ctx.font = `400 ${Math.round(2 * CQ)}px ${sans}`;
    spaced(ctx, romanDate(date), cx, H - 8 * CQ, Math.round(2 * CQ * 0.34));
  }

  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

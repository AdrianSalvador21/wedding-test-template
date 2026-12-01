'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { fetchEventImages } from '../../../hooks/useEventImages';
import { dotDate, eventDate, eventPlace, honoreeName } from '../../xv/format';
import { cormorant, ebGaramond, pinyon } from '../fonts';
import { ROMANCE_COPY } from '../copy';

// Spec 38 — tarjeta QR del álbum de Romance (PNG 1200 × 1600, 15 × 20 cm). Composición de las
// pantallas aprobadas (scratchpad/xvrs, "QR del álbum"): papel crema arriba con el nombre en
// caligrafía rosa, una línea en cursiva, el QR con los pasos i./ii./iii. entre dos filetes y, abajo,
// una banda de foto (slot `card`) con la fecha. Sin foto, el papel ocupa toda la tarjeta.

const W = 1200;
const H = 1600;
const CQ = W / 100;
const CREAM = '#FBF6F0';
const ROSE = '#94585E';
const INK = '#33262A';
const STEP = '#4A3A3D';
const WINE = '#4F1F2A';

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

export async function renderRomanceQrPng(wedding: Partial<WeddingData> & { id: string }, url: string, lang: 'es' | 'en'): Promise<Blob> {
  const c = ROMANCE_COPY[lang].card;
  const script = pinyon.style.fontFamily;
  const serif = cormorant.style.fontFamily;
  const text = ebGaramond.style.fontFamily;
  if (document.fonts) {
    await Promise.all([`400 180px ${script}`, `italic 400 55px ${serif}`, `400 35px ${text}`].map((f) => document.fonts.load(f).catch(() => undefined)));
  }
  const QRCode = (await import('qrcode')).default;
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, { width: 420, margin: 0, errorCorrectionLevel: 'M', color: { dark: WINE, light: CREAM } });
  const images = await fetchEventImages(wedding.id);
  const photo = images.slots.card ? await loadImage(images.slots.card) : null;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';

  const date = eventDate(wedding);
  const city = eventPlace(wedding).split('·')[0].trim();
  const dateLine = [date ? dotDate(date) : '', city].filter(Boolean).join(' · ');
  const botH = photo ? Math.round(H * 0.3) : 0;
  const topH = H - botH;
  const cx = W / 2;

  // Medidas primero: el bloque (etiqueta, nombre, línea en cursiva y la franja del QR) se centra en el
  // papel para no dejar un hueco sobre la foto.
  const name = honoreeName(wedding);
  let nameSize = 15 * CQ;
  ctx.font = `400 ${nameSize}px ${script}`;
  while (ctx.measureText(name).width > W - 16 * CQ && nameSize > 60) {
    nameSize -= 4;
    ctx.font = `400 ${nameSize}px ${script}`;
  }
  ctx.font = `italic 400 ${Math.round(4.6 * CQ)}px ${serif}`;
  const lineRows = wrap(ctx, c.line, W - 16 * CQ);
  const left = 8 * CQ;
  const right = W - 8 * CQ;
  const qrBox = 34 * CQ;
  const padB = 4 * CQ;
  const stepsX = left + qrBox + 6 * CQ;
  const stepsW = right - stepsX;
  ctx.font = `400 ${Math.round(2.9 * CQ)}px ${text}`;
  const stepRows = c.steps.map((s) => wrap(ctx, s, stepsW - 6.4 * CQ));
  const stepLine = 2.9 * CQ * 1.35;
  const stepsH = stepRows.reduce((h, r) => h + r.length * stepLine, 0) + 2 * CQ * (stepRows.length - 1);
  const rowH = Math.max(qrBox, stepsH);
  const headH = 2.4 * CQ + 1 * CQ + nameSize * 0.95 + 0.6 * CQ + 4.6 * CQ + (lineRows.length - 1) * 5.5 * CQ;
  const blockH = headH + 4.4 * CQ + padB * 2 + rowH;
  const top = Math.max(7 * CQ, (topH - blockH) / 2);

  // Encabezado: etiqueta, nombre en caligrafía y la línea en cursiva
  ctx.textAlign = 'center';
  let y = top + 2.4 * CQ;
  ctx.fillStyle = ROSE;
  ctx.font = `400 ${Math.round(2.4 * CQ)}px ${text}`;
  spaced(ctx, c.eyebrow.toUpperCase(), cx, y, Math.round(2.4 * CQ * 0.26));
  y += 1 * CQ + nameSize * 0.95;
  ctx.font = `400 ${nameSize}px ${script}`;
  ctx.fillText(name, cx, y);
  ctx.fillStyle = INK;
  ctx.font = `italic 400 ${Math.round(4.6 * CQ)}px ${serif}`;
  y += 0.6 * CQ + 4.6 * CQ;
  lineRows.forEach((l, i) => ctx.fillText(l, cx, y + i * 5.5 * CQ));
  y += (lineRows.length - 1) * 5.5 * CQ;

  // Franja central entre dos filetes: QR a la izquierda, pasos a la derecha
  const lineTop = y + 4.4 * CQ;
  const lineBottom = lineTop + padB * 2 + rowH;

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, lineTop);
  ctx.lineTo(right, lineTop);
  ctx.moveTo(left, lineBottom);
  ctx.lineTo(right, lineBottom);
  ctx.stroke();

  ctx.drawImage(qrCanvas, left, lineTop + padB + (rowH - qrBox) / 2, qrBox, qrBox);

  ctx.textAlign = 'left';
  let sy = lineTop + padB + (rowH - stepsH) / 2;
  stepRows.forEach((rows, i) => {
    const base = sy + 2.9 * CQ;
    ctx.fillStyle = ROSE;
    ctx.font = `italic 400 ${Math.round(4 * CQ)}px ${serif}`;
    ctx.fillText(['i.', 'ii.', 'iii.'][i], stepsX, base + 0.4 * CQ);
    ctx.fillStyle = STEP;
    ctx.font = `400 ${Math.round(2.9 * CQ)}px ${text}`;
    rows.forEach((r, j) => ctx.fillText(r, stepsX + 6.4 * CQ, base + j * stepLine));
    sy += rows.length * stepLine + 2 * CQ;
  });

  // Banda de foto con la fecha; sin foto, la fecha va al pie del papel
  ctx.textAlign = 'center';
  if (photo) {
    const scale = Math.max(W / photo.width, botH / photo.height);
    const sw = W / scale;
    const sh = botH / scale;
    ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) * 0.4, sw, sh, 0, topH, W, botH);
    if (dateLine) {
      // Velo vino al pie de la foto para que la fecha se lea sobre cualquier imagen
      const veil = ctx.createLinearGradient(0, H - 14 * CQ, 0, H);
      veil.addColorStop(0, 'rgba(40,15,22,0)');
      veil.addColorStop(1, 'rgba(40,15,22,.55)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, H - 14 * CQ, W, 14 * CQ);
      ctx.save();
      ctx.shadowColor = 'rgba(40,15,22,.5)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 1;
      ctx.fillStyle = '#FFF6F1';
      ctx.font = `400 ${Math.round(2.3 * CQ)}px ${text}`;
      spaced(ctx, dateLine.toUpperCase(), cx, H - 3.6 * CQ, Math.round(2.3 * CQ * 0.3));
      ctx.restore();
    }
  } else if (dateLine) {
    ctx.fillStyle = ROSE;
    ctx.font = `400 ${Math.round(2.3 * CQ)}px ${text}`;
    spaced(ctx, dateLine.toUpperCase(), cx, H - 7 * CQ, Math.round(2.3 * CQ * 0.3));
  }

  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

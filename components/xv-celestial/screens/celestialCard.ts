'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { fetchEventImages } from '../../../hooks/useEventImages';
import { dotDate, eventDate, honoreeName } from '../../xv/format';
import { gilda, jost } from '../fonts';
import { CELESTIAL_COPY } from '../copy';

// Spec 38 — tarjeta QR del álbum de Celestial (PNG 1200 × 1600, 15 × 20 cm). Composición de las
// pantallas aprobadas (scratchpad/xvcs v3, "QR del álbum"): una franja de foto a la izquierda (slot
// `card`) y, en papel perla con tinta medianoche, la estrella, el nombre, el QR, la frase, los tres
// pasos y la fecha con la luna. Sin foto, el papel ocupa toda la tarjeta.

const W = 1200;
const H = 1600;
const CQ = W / 100;
const PEARL = '#EEF1F6';
const INK = '#121A36';
const MUTED = '#59627C';
const GOLD = '#B49A5E';
const GOLD_INK = '#9A7F45';
const LINE = 'rgba(18,26,54,.16)';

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

// Estrella de cuatro puntas (24 × 24) escalada a `size`
function spark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, fill: string) {
  const s = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.fill(new Path2D('M12 0C12.9 7.6 16.4 11.1 24 12C16.4 12.9 12.9 16.4 12 24C11.1 16.4 7.6 12.9 0 12C7.6 11.1 11.1 7.6 12 0Z'));
  ctx.restore();
}

// Luna creciente (32 × 32) escalada a `size`
function crescent(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, stroke: string) {
  const s = size / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke(new Path2D('M20 4a12 12 0 1 0 8 19.5A10 10 0 0 1 20 4Z'));
  ctx.restore();
}

export async function renderCelestialQrPng(wedding: Partial<WeddingData> & { id: string }, url: string, lang: 'es' | 'en'): Promise<Blob> {
  const c = CELESTIAL_COPY[lang].card;
  const display = gilda.style.fontFamily;
  const sans = jost.style.fontFamily;
  if (document.fonts) {
    await Promise.all([`400 125px ${display}`, `400 26px ${sans}`, `300 29px ${sans}`].map((f) => document.fonts.load(f).catch(() => undefined)));
  }
  const QRCode = (await import('qrcode')).default;
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, { width: 460, margin: 0, errorCorrectionLevel: 'M', color: { dark: INK, light: '#FFFFFF' } });
  const images = await fetchEventImages(wedding.id);
  const photo = images.slots.card ? await loadImage(images.slots.card) : null;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = PEARL;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  // Franja de foto (40 %) que se funde con el papel
  const stripW = photo ? Math.round(W * 0.4) : 0;
  if (photo) {
    const scale = Math.max(stripW / photo.width, H / photo.height);
    const sw = stripW / scale;
    const sh = H / scale;
    ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) * 0.4, sw, sh, 0, 0, stripW, H);
    const fade = ctx.createLinearGradient(stripW * 0.7, 0, stripW, 0);
    fade.addColorStop(0, 'rgba(238,241,246,0)');
    fade.addColorStop(1, 'rgba(238,241,246,.9)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, stripW, H);
  }

  const x = stripW + 6 * CQ;
  const colW = W - x - 6 * CQ;
  let y = 8 * CQ;

  // Etiqueta con estrella
  spark(ctx, x, y, 2.2 * CQ, GOLD);
  ctx.fillStyle = MUTED;
  ctx.font = `400 ${Math.round(2.1 * CQ)}px ${sans}`;
  spaced(ctx, c.eyebrow.toUpperCase(), x + 3.8 * CQ, y + 2 * CQ, Math.round(2.1 * CQ * 0.3));
  y += 2.2 * CQ;

  // Nombre
  const name = honoreeName(wedding);
  let nameSize = 10.4 * CQ;
  ctx.font = `400 ${nameSize}px ${display}`;
  while (ctx.measureText(name).width > colW && nameSize > 48) {
    nameSize -= 4;
    ctx.font = `400 ${nameSize}px ${display}`;
  }
  y += 2.6 * CQ + nameSize * 0.82;
  ctx.fillStyle = INK;
  ctx.fillText(name, x, y);

  // QR en blanco con filete
  y += 6 * CQ;
  const qrBox = Math.min(38 * CQ, colW);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, qrBox, qrBox);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, qrBox - 2, qrBox - 2);
  const qp = 2.4 * CQ;
  ctx.drawImage(qrCanvas, x + qp, y + qp, qrBox - qp * 2, qrBox - qp * 2);
  y += qrBox;

  // Frase
  ctx.fillStyle = INK;
  ctx.font = `400 ${Math.round(4.4 * CQ)}px ${display}`;
  const lines = wrap(ctx, c.line, colW);
  y += 5 * CQ + 4.4 * CQ * 0.8;
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * 5.3 * CQ));
  y += (lines.length - 1) * 5.3 * CQ;

  // Pasos 1 · 2 · 3 bajo un filete
  y += 3.4 * CQ;
  ctx.strokeStyle = LINE;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + colW, y);
  ctx.stroke();
  y += 3 * CQ;
  const stepPx = Math.round(2.4 * CQ);
  const stepLine = stepPx * 1.4;
  c.steps.forEach((step, i) => {
    ctx.fillStyle = GOLD_INK;
    ctx.font = `400 ${Math.round(3.4 * CQ)}px ${display}`;
    ctx.fillText(String(i + 1), x, y + 2.8 * CQ);
    ctx.fillStyle = MUTED;
    ctx.font = `300 ${stepPx}px ${sans}`;
    const rows = wrap(ctx, step, colW - 5 * CQ);
    rows.forEach((r, j) => ctx.fillText(r, x + 5 * CQ, y + 2.6 * CQ + j * stepLine));
    y += rows.length * stepLine + 1.8 * CQ;
  });

  // Pie: luna y fecha
  const date = eventDate(wedding);
  if (date) {
    const fy = H - 6 * CQ;
    crescent(ctx, x, fy - 3.4 * CQ, 4 * CQ, INK);
    ctx.fillStyle = MUTED;
    ctx.font = `400 ${Math.round(1.9 * CQ)}px ${sans}`;
    spaced(ctx, dotDate(date), x + 5.6 * CQ, fy - 0.8 * CQ, Math.round(1.9 * CQ * 0.3));
  }

  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

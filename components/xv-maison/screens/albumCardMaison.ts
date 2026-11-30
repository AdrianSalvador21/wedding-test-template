'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { fetchEventImages } from '../../../hooks/useEventImages';
import { bodoni } from '../fonts';
import { MAISON_COPY } from '../copy';
import { dotDate, eventDate, eventPlace, honoreeName } from '../useMaison';

// Spec 37 — tarjeta QR del álbum de Maison (PNG de 1200 × 1600 para imprimir en 15 × 20 cm). Mismas
// proporciones que la tarjeta de las pantallas aprobadas (scratchpad/xvms, "QR del álbum"): foto del
// slot `card` arriba (44 %), nombre en Bodoni, QR con marco y tres pasos. Sin foto, el papel ocupa
// toda la tarjeta.

const W = 1200;
const H = 1600;
const CQ = W / 100; // 1 cqi del prototipo = 12 px
const PAPER = '#FBFAF8';
const INK = '#111111';

function manropeFamily(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-manrope').trim();
  return v ? `${v}, Manrope, Arial, sans-serif` : 'Manrope, Arial, sans-serif';
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, posY = 0.4) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.width - sw) / 2;
  const sy = (img.height - sh) * posY;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number) {
  const spacing = ctx as unknown as { letterSpacing?: string };
  const supported = typeof spacing.letterSpacing === 'string';
  if (supported) spacing.letterSpacing = `${px}px`;
  ctx.fillText(text, x, y);
  if (supported) spacing.letterSpacing = '0px';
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

export async function renderMaisonQrPng(wedding: Partial<WeddingData> & { id: string }, url: string, lang: 'es' | 'en'): Promise<Blob> {
  const c = MAISON_COPY[lang].card;
  const serif = bodoni.style.fontFamily;
  const sans = manropeFamily();
  if (document.fonts) {
    await Promise.all(
      [`400 180px ${serif}`, `italic 400 90px ${serif}`, `400 64px ${serif}`, `500 28px ${sans}`, `400 31px ${sans}`].map((f) => document.fonts.load(f).catch(() => undefined))
    );
  }
  const QRCode = (await import('qrcode')).default;
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, { width: 420, margin: 0, errorCorrectionLevel: 'M', color: { dark: INK, light: '#FFFFFF' } });

  const images = await fetchEventImages(wedding.id);
  const photo = images.slots.card ? await loadImage(images.slots.card) : null;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';

  const pad = 7 * CQ;
  const photoH = photo ? Math.round(H * 0.44) : 0;
  if (photo) {
    drawCover(ctx, photo, 0, 0, W, photoH);
    const g = ctx.createLinearGradient(0, photoH, 0, photoH * 0.55);
    g.addColorStop(0, 'rgba(0,0,0,0.45)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, photoH);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `500 ${Math.round(2.3 * CQ)}px ${sans}`;
    spaced(ctx, c.eyebrow.toUpperCase(), pad, photoH - 5 * CQ, Math.round(2.3 * CQ * 0.32));
  }

  // Nombre
  const name = honoreeName(wedding);
  let y = photoH + 6 * CQ + 15 * CQ * 0.78;
  if (!photo) {
    ctx.fillStyle = INK;
    ctx.font = `500 ${Math.round(2.3 * CQ)}px ${sans}`;
    spaced(ctx, c.eyebrow.toUpperCase(), pad, 12 * CQ, Math.round(2.3 * CQ * 0.32));
    y = 34 * CQ;
  }
  ctx.fillStyle = INK;
  let nameSize = 15 * CQ;
  ctx.font = `400 ${nameSize}px ${serif}`;
  const xvSize = () => Math.round(nameSize * 0.52);
  const measure = () => {
    ctx.font = `400 ${nameSize}px ${serif}`;
    const a = ctx.measureText(`${name} `).width;
    ctx.font = `italic 400 ${xvSize()}px ${serif}`;
    return a + ctx.measureText('XV').width;
  };
  while (measure() > W - pad * 2 && nameSize > 60) nameSize -= 4;
  ctx.font = `400 ${nameSize}px ${serif}`;
  ctx.fillText(name, pad, y);
  const nameW = ctx.measureText(`${name} `).width;
  ctx.font = `italic 400 ${xvSize()}px ${serif}`;
  ctx.fillText('XV', pad + nameW, y);

  // QR y pasos
  const foot = H - 5.5 * CQ;
  const rowTop = y + 4.5 * CQ + (photo ? 0 : 6 * CQ);
  const rowBottom = foot - 2.6 * CQ - 4.5 * CQ;
  const qrBox = 37 * CQ;
  const qrY = rowTop + Math.max(0, (rowBottom - rowTop - qrBox) / 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(pad, qrY, qrBox, qrBox);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad + 1, qrY + 1, qrBox - 2, qrBox - 2);
  const inner = qrBox - 2 * 2.4 * CQ;
  ctx.drawImage(qrCanvas, pad + 2.4 * CQ, qrY + 2.4 * CQ, inner, inner);

  const tx = pad + qrBox + 6 * CQ;
  const tw = W - pad - tx;
  const lineSize = Math.round(4.8 * CQ);
  ctx.fillStyle = INK;
  ctx.font = `400 ${lineSize}px ${serif}`;
  const lines = wrap(ctx, c.line, tw);
  const stepSize = Math.round(2.4 * CQ);
  ctx.font = `400 ${stepSize}px ${sans}`;
  const stepLines = c.steps.map((s) => wrap(ctx, s, tw - 5 * CQ));
  const blockH = lines.length * lineSize * 1.15 + 3.6 * CQ + stepLines.reduce((acc, l) => acc + l.length * stepSize * 1.4 + 1.6 * CQ, 0);
  // Centrado con el QR; si el texto es más alto que el QR, arranca arriba del renglón.
  let ty = Math.max(rowTop, Math.min(qrY + qrBox / 2 - blockH / 2, rowBottom - blockH)) + lineSize * 0.85;
  ctx.font = `400 ${lineSize}px ${serif}`;
  lines.forEach((l) => {
    ctx.fillText(l, tx, ty);
    ty += lineSize * 1.15;
  });
  ty += 3.6 * CQ - lineSize * 0.15;
  stepLines.forEach((ls, i) => {
    ctx.fillStyle = INK;
    ctx.font = `400 ${Math.round(3.2 * CQ)}px ${serif}`;
    ctx.fillText(String(i + 1), tx, ty + stepSize * 0.1);
    ctx.fillStyle = '#3b3834';
    ctx.font = `400 ${stepSize}px ${sans}`;
    ls.forEach((l, j) => ctx.fillText(l, tx + 5 * CQ, ty + j * stepSize * 1.4));
    ty += ls.length * stepSize * 1.4 + 1.6 * CQ;
  });

  // Pie
  ctx.fillStyle = INK;
  ctx.fillRect(pad, foot - 2.6 * CQ - 2 * CQ, W - pad * 2, 2);
  ctx.font = `500 ${Math.round(2 * CQ)}px ${sans}`;
  const date = eventDate(wedding);
  const left = date ? dotDate(date) : '';
  const right = eventPlace(wedding).split('·')[0].trim().toUpperCase();
  spaced(ctx, left, pad, foot, Math.round(2 * CQ * 0.32));
  const rw = ctx.measureText(right).width + right.length * 2 * CQ * 0.32;
  spaced(ctx, right, W - pad - rw, foot, Math.round(2 * CQ * 0.32));

  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

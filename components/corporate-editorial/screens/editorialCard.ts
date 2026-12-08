'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { bi } from '../../xv/format';
import { companyName, corp, dayAndMonth, plain } from '../../corporate/format';
import { editorialSerif } from '../fonts';
import { EDITORIAL_COPY } from '../copy';
import { headlineLines, romanDot } from '../sections';

// Spec 40 — tarjeta QR del álbum de Editorial (PNG vertical 1080 × 1920). Composición del diseño
// aprobado ("Tarjeta QR"): una portada verde de revista con la cabecera, el título gigante, el QR sobre
// papel y los pasos al pie.

const W = 1080;
const H = 1920;
const PINE = '#16302A';
const PAPER = '#FBFAF8';
const ON = '#F3F0E8';
const MUTE = '#A3B1AA';
const GOLD = '#CDB48C';
const HAIR = 'rgba(243,240,232,.22)';

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number) {
  const s = ctx as unknown as { letterSpacing?: string };
  const ok = typeof s.letterSpacing === 'string';
  if (ok) s.letterSpacing = `${px}px`;
  ctx.fillText(text, x, y);
  if (ok) s.letterSpacing = '0px';
}

export async function renderEditorialQrPng(wedding: Partial<WeddingData> & { id: string }, url: string, lang: 'es' | 'en'): Promise<Blob> {
  const c = EDITORIAL_COPY[lang].card;
  const serif = editorialSerif.style.fontFamily;
  const sans = 'Manrope, "Helvetica Neue", Arial, sans-serif';
  if (document.fonts) {
    await Promise.all([`400 120px ${serif}`, `italic 400 120px ${serif}`, `500 24px ${sans}`].map((f) => document.fonts.load(f).catch(() => undefined)));
  }
  const QRCode = (await import('qrcode')).default;
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, { width: 480, margin: 0, errorCorrectionLevel: 'M', color: { dark: '#111111', light: PAPER } });

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = PINE;
  ctx.fillRect(0, 0, W, H);

  const X = 80;
  const R = W - 80;
  const company = companyName(wedding);

  // Cabecera: nombre (última palabra en itálica oro) y "Álbum · 16 · XII"
  ctx.fillStyle = ON;
  ctx.fillRect(X, 96, R - X, 2);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const words = company.split(/\s+/).filter(Boolean);
  const head = words.slice(0, -1).join(' ');
  const last = words[words.length - 1] || '';
  ctx.font = `400 64px ${serif}`;
  ctx.fillText(head ? `${head} ` : '', X, 186);
  const headW = head ? ctx.measureText(`${head} `).width : 0;
  ctx.fillStyle = GOLD;
  ctx.font = `italic 400 64px ${serif}`;
  ctx.fillText(last, X + headW, 186);
  ctx.textAlign = 'right';
  ctx.fillStyle = MUTE;
  ctx.font = `500 22px ${sans}`;
  spaced(ctx, c.issue.toUpperCase(), R, 152, 6);
  spaced(ctx, romanDot(wedding, false), R, 186, 6);
  ctx.fillStyle = HAIR;
  ctx.fillRect(X, 216, R - X, 2);

  // Título gigante, una línea por tramo
  ctx.textAlign = 'left';
  const lines = headlineLines(bi(corp(wedding).headline, lang) || plain(bi(corp(wedding).eventName, lang)) || company).slice(0, 4);
  let y = 420;
  lines.forEach((l) => {
    let size = 150;
    ctx.font = `${l.em ? 'italic ' : ''}400 ${size}px ${serif}`;
    while (ctx.measureText(l.text).width > R - X && size > 70) {
      size -= 6;
      ctx.font = `${l.em ? 'italic ' : ''}400 ${size}px ${serif}`;
    }
    ctx.fillStyle = l.em ? GOLD : ON;
    ctx.fillText(l.text, X, y);
    y += size * 0.92;
  });

  // QR sobre papel y pasos a la derecha
  const box = 460;
  const qy = Math.max(y + 60, 1040);
  ctx.fillStyle = PAPER;
  ctx.fillRect(X, qy, box, box);
  ctx.drawImage(qrCanvas, X + 22, qy + 22, box - 44, box - 44);
  ctx.textAlign = 'left';
  let sy = qy + 60;
  c.steps.forEach((step, i) => {
    ctx.fillStyle = GOLD;
    ctx.font = `italic 400 54px ${serif}`;
    ctx.fillText(String(i + 1), X + box + 50, sy);
    ctx.fillStyle = ON;
    ctx.font = `400 30px ${sans}`;
    const words2 = step.split(' ');
    let line = '';
    let ly = sy + 46;
    for (const w of words2) {
      const next = line ? `${line} ${w}` : w;
      if (ctx.measureText(next).width > R - (X + box + 50) && line) {
        ctx.fillText(line, X + box + 50, ly);
        line = w;
        ly += 40;
      } else line = next;
    }
    if (line) ctx.fillText(line, X + box + 50, ly);
    sy = ly + 90;
  });

  // Pie: fecha, lugar e Invyta
  const dm = dayAndMonth(wedding, lang);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  ctx.fillStyle = HAIR;
  ctx.fillRect(X, H - 230, R - X, 2);
  ctx.fillStyle = ON;
  ctx.font = `400 40px ${serif}`;
  ctx.textAlign = 'left';
  if (dm) ctx.fillText(lang === 'en' ? `${dm.weekday}, ${dm.month} ${dm.day}` : `${dm.weekday} ${dm.day} ${dm.month}`, X, H - 160);
  if (venue) {
    ctx.fillStyle = MUTE;
    ctx.font = `400 28px ${sans}`;
    ctx.fillText(venue, X, H - 116);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = MUTE;
  ctx.font = `500 20px ${sans}`;
  spaced(ctx, 'INVYTA', R, H - 116, 6);

  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

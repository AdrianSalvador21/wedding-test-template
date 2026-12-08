'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { bi } from '../../xv/format';
import { accessTime, companyName, corp, dayAndMonth, plain } from '../../corporate/format';
import { ESCRITURA_DEFAULT_ACCENT, isAccent } from '../../../lib/corporate/accent';
import { escrituraSans, escrituraSerif } from '../fonts';
import { ESCRITURA_COPY } from '../copy';

// Spec 40 — tarjeta QR del álbum de Escritura (PNG vertical 1080 × 1920): hoja blanca con margen de
// protocolo en tinta, membrete con el nombre, el QR al centro y la fecha, hora y lugar al pie.

const W = 1080;
const H = 1920;
const PAPER = '#FAF8F4';
const SHEET = '#FFFFFF';
const INK = '#1E2731';
const GRAY = '#6A6F76';
const HAIR = '#E2DCD2';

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

export async function renderEscrituraQrPng(wedding: Partial<WeddingData> & { id: string }, url: string, lang: 'es' | 'en'): Promise<Blob> {
  const c = ESCRITURA_COPY[lang].card;
  const accent = isAccent(wedding.corporate?.accent) ? wedding.corporate!.accent! : ESCRITURA_DEFAULT_ACCENT;
  const serif = escrituraSerif.style.fontFamily;
  const sans = escrituraSans.style.fontFamily;
  if (document.fonts) {
    await Promise.all([`500 96px ${serif}`, `italic 500 60px ${serif}`, `500 24px ${sans}`].map((f) => document.fonts.load(f).catch(() => undefined)));
  }
  const QRCode = (await import('qrcode')).default;
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, { width: 560, margin: 0, errorCorrectionLevel: 'M', color: { dark: INK, light: SHEET } });

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  // Hoja
  const SX = 60;
  const SY = 60;
  ctx.fillStyle = SHEET;
  ctx.fillRect(SX, SY, W - SX * 2, H - SY * 2);
  // Margen de protocolo
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.45;
  ctx.fillRect(SX + 56, SY, 2, H - SY * 2);
  ctx.fillRect(SX + 64, SY, 2, H - SY * 2);
  ctx.globalAlpha = 1;

  const X = SX + 130;
  const RIGHT = W - SX - 70;
  const company = companyName(wedding);

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `600 46px ${serif}`;
  ctx.fillText(company, X, SY + 140);
  ctx.fillStyle = accent;
  ctx.font = `500 22px ${sans}`;
  spaced(ctx, c.label.toUpperCase(), X, SY + 190, 6);
  ctx.fillStyle = HAIR;
  ctx.fillRect(X, SY + 230, RIGHT - X, 2);

  // Título
  const title = plain(bi(corp(wedding).eventName, lang) || company);
  ctx.fillStyle = INK;
  ctx.font = `500 96px ${serif}`;
  const lines = wrap(ctx, title, RIGHT - X);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, X, SY + 380 + i * 100));
  const after = SY + 380 + (Math.min(lines.length, 2) - 1) * 100;

  ctx.fillStyle = accent;
  ctx.font = `italic 500 54px ${serif}`;
  ctx.fillText(c.scan.replace(/\*/g, ''), X, after + 110);

  // QR
  const qrSize = 560;
  const qrY = after + 190;
  ctx.drawImage(qrCanvas, X + (RIGHT - X) / 2 - qrSize / 2, qrY, qrSize, qrSize);

  ctx.textAlign = 'center';
  ctx.fillStyle = GRAY;
  ctx.font = `500 22px ${sans}`;
  spaced(ctx, c.steps.toUpperCase(), X + (RIGHT - X) / 2, qrY + qrSize + 70, 5);

  // Datos al pie
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  const row = [dm ? (lang === 'en' ? `${dm.month} ${dm.day}` : `${dm.day} ${dm.month.replace(/^de /, '')}`) : '', time ? (lang === 'en' ? time : `${time} h`) : '', venue].filter(Boolean).join('  ·  ');
  ctx.fillStyle = HAIR;
  ctx.fillRect(X, H - SY - 200, RIGHT - X, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `500 36px ${serif}`;
  wrap(ctx, row, RIGHT - X)
    .slice(0, 2)
    .forEach((l, i) => ctx.fillText(l, X, H - SY - 130 + i * 46));
  ctx.fillStyle = GRAY;
  ctx.font = `500 20px ${sans}`;
  ctx.textAlign = 'right';
  spaced(ctx, 'INVYTA', RIGHT, H - SY - 40, 6);

  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

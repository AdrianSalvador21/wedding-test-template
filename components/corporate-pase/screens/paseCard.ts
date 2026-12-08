'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { bi } from '../../xv/format';
import { accessTime, companyName, corp, dayAndMonth, plain } from '../../corporate/format';
import { paseSerif } from '../fonts';
import { PASE_COPY } from '../copy';

// Spec 40 — tarjeta QR del álbum de Pase de acceso (PNG vertical 1080 × 1920). Composición del diseño
// aprobado ("Tarjeta QR"): verde bosque, el título del evento, un talón de papel con el QR, una
// perforación con muescas y la fecha, hora y lugar al pie.

const W = 1080;
const H = 1920;
const PINE = '#16302A';
const PAPER = '#FBFAF8';
const INK = '#111111';
const GRAY = '#6F6B66';
const ON = '#F4F1EA';
const MUTE = '#A9B5AE';
const GOLD_SOFT = '#CDB48C';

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

/** Línea punteada horizontal con muescas en los extremos (el color del fondo). */
function perforation(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, notch: string) {
  ctx.save();
  ctx.strokeStyle = 'rgba(17,17,17,.3)';
  ctx.lineWidth = 4;
  ctx.setLineDash([2, 12]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0 + 44, y);
  ctx.lineTo(x1 - 44, y);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = notch;
  [x0, x1].forEach((x) => {
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
  });
}

export async function renderPaseQrPng(wedding: Partial<WeddingData> & { id: string }, url: string, lang: 'es' | 'en'): Promise<Blob> {
  const c = PASE_COPY[lang].card;
  const serif = paseSerif.style.fontFamily;
  const sans = 'Manrope, "Helvetica Neue", Arial, sans-serif';
  if (document.fonts) {
    await Promise.all([`400 90px ${serif}`, `italic 400 60px ${serif}`, `600 24px ${sans}`].map((f) => document.fonts.load(f).catch(() => undefined)));
  }
  const QRCode = (await import('qrcode')).default;
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, { width: 560, margin: 0, errorCorrectionLevel: 'M', color: { dark: PINE, light: PAPER } });

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = PINE;
  ctx.fillRect(0, 0, W, H);

  const company = companyName(wedding);
  const PAD = 80;

  // Fila superior: etiqueta y empresa
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = MUTE;
  ctx.font = `600 24px ${sans}`;
  ctx.textAlign = 'left';
  spaced(ctx, c.label.toUpperCase(), PAD, 130, 6);
  ctx.textAlign = 'right';
  spaced(ctx, company.toUpperCase(), W - PAD, 130, 6);

  // Título del evento
  const title = plain(bi(corp(wedding).headline, lang) || bi(corp(wedding).eventName, lang) || company);
  ctx.textAlign = 'left';
  ctx.fillStyle = ON;
  ctx.font = `400 104px ${serif}`;
  const lines = wrap(ctx, title, W - PAD * 2);
  lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, PAD, 290 + i * 108));
  const titleEnd = 290 + (Math.min(lines.length, 3) - 1) * 108;

  // Talón de papel
  const slipX = PAD;
  const slipW = W - PAD * 2;
  const slipY = titleEnd + 90;
  const slipH = H - slipY - 230;
  ctx.fillStyle = PAPER;
  ctx.fillRect(slipX, slipY, slipW, slipH);

  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `400 58px ${serif}`;
  const scan = c.scan.replace(/\*/g, '');
  ctx.fillText(scan, slipX + 48, slipY + 110);

  // QR
  const qrSize = Math.min(560, slipH - 420);
  const qrY = slipY + 170;
  ctx.drawImage(qrCanvas, W / 2 - qrSize / 2, qrY, qrSize, qrSize);

  // Pasos
  ctx.textAlign = 'center';
  ctx.fillStyle = GRAY;
  ctx.font = `600 22px ${sans}`;
  spaced(ctx, c.steps.toUpperCase(), W / 2, qrY + qrSize + 70, 5);

  // Perforación y fila de datos
  const perfY = slipY + slipH - 130;
  perforation(ctx, slipX, slipX + slipW, perfY, PINE);
  const dm = dayAndMonth(wedding, lang);
  const time = accessTime(wedding);
  const venue = bi(wedding.event?.receptionVenue?.name, lang);
  const row = [
    dm ? (lang === 'en' ? `${dm.month.slice(0, 3)} ${dm.day}` : `${dm.day} ${dm.month.replace(/^de /, '').slice(0, 3)}`) : '',
    time ? (lang === 'en' ? time : `${time} h`) : '',
    venue,
  ].filter(Boolean);
  ctx.fillStyle = GRAY;
  ctx.font = `600 24px ${sans}`;
  ctx.textAlign = 'left';
  if (row[0]) spaced(ctx, row[0].toUpperCase(), slipX + 48, perfY + 80, 5);
  ctx.textAlign = 'center';
  if (row[1]) spaced(ctx, row[1].toUpperCase(), W / 2, perfY + 80, 5);
  ctx.textAlign = 'right';
  if (row[2]) spaced(ctx, row[2].toUpperCase(), slipX + slipW - 48, perfY + 80, 5);

  // Pie
  ctx.fillStyle = GOLD_SOFT;
  ctx.font = `italic 400 40px ${serif}`;
  ctx.textAlign = 'left';
  ctx.fillText(company, PAD, H - 120);
  ctx.fillStyle = MUTE;
  ctx.font = `600 22px ${sans}`;
  ctx.textAlign = 'right';
  spaced(ctx, 'INVYTA', W - PAD, H - 124, 6);

  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

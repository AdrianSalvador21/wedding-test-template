'use client';

import type { WeddingData } from '../../../src/types/wedding';
import { bi } from '../../xv/format';
import { companyInitials, companyName, corp, dayAndMonth, plain } from '../../corporate/format';
import { grabadoSerif } from '../fonts';
import { GRABADO_COPY } from '../copy';

// Spec 40 — tarjeta QR del álbum de Grabado (PNG vertical 1080 × 1920). Composición del diseño aprobado
// ("Tarjeta QR"): verde bosque con filete oro doble, sello de la empresa, título, el QR sobre papel y la
// fecha al pie.

const W = 1080;
const H = 1920;
const PINE = '#16302A';
const PAPER = '#FBFAF8';
const ON = '#F4F1EA';
const MUTE = '#A9B5AE';
const GOLD = '#CDB48C';
const GOLD_LINE = 'rgba(205,180,140,.55)';
const GOLD_LINE_2 = 'rgba(205,180,140,.28)';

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

export async function renderGrabadoQrPng(wedding: Partial<WeddingData> & { id: string }, url: string, lang: 'es' | 'en'): Promise<Blob> {
  const c = GRABADO_COPY[lang].card;
  const serif = grabadoSerif.style.fontFamily;
  const sans = 'Manrope, "Helvetica Neue", Arial, sans-serif';
  if (document.fonts) {
    await Promise.all([`400 90px ${serif}`, `italic 400 60px ${serif}`, `500 24px ${sans}`].map((f) => document.fonts.load(f).catch(() => undefined)));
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

  // Filete doble
  ctx.strokeStyle = GOLD_LINE;
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, W - 104, H - 104);
  ctx.strokeStyle = GOLD_LINE_2;
  ctx.strokeRect(70, 70, W - 140, H - 140);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const cx = W / 2;
  const company = companyName(wedding);

  // Sello con iniciales
  const seal = 110;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - seal / 2, 170, seal, seal);
  ctx.fillStyle = GOLD;
  ctx.font = `italic 400 48px ${serif}`;
  ctx.fillText(companyInitials(company), cx, 170 + seal / 2 + 17);

  // Etiqueta
  ctx.font = `500 24px ${sans}`;
  spaced(ctx, `${c.eyebrow} · ${company}`.toUpperCase(), cx, 360, 7);

  // Título
  const title = plain(bi(corp(wedding).headline, lang) || bi(corp(wedding).eventName, lang));
  ctx.fillStyle = ON;
  ctx.font = `400 84px ${serif}`;
  const lines = wrap(ctx, title, W - 260);
  lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, cx, 480 + i * 96));
  let y = 480 + (Math.min(lines.length, 3) - 1) * 96 + 70;

  // QR sobre papel
  const box = 600;
  ctx.fillStyle = PAPER;
  ctx.fillRect(cx - box / 2, y, box, box);
  ctx.drawImage(qrCanvas, cx - box / 2 + 20, y + 20, box - 40, box - 40);
  y += box + 90;

  // Pasos
  ctx.font = `400 34px ${sans}`;
  c.steps.forEach((step, i) => {
    ctx.fillStyle = GOLD;
    ctx.font = `italic 400 40px ${serif}`;
    ctx.fillText(String(i + 1), cx, y);
    ctx.fillStyle = MUTE;
    ctx.font = `400 32px ${sans}`;
    ctx.fillText(step, cx, y + 46);
    y += 116;
  });

  // Pie: fecha
  const dm = dayAndMonth(wedding, lang);
  if (dm) {
    ctx.fillStyle = ON;
    ctx.font = `400 40px ${serif}`;
    ctx.fillText(lang === 'en' ? `${dm.weekday}, ${dm.month} ${dm.day}` : `${dm.weekday} ${dm.day} ${dm.month}`, cx, H - 170);
  }
  ctx.fillStyle = MUTE;
  ctx.font = `500 20px ${sans}`;
  spaced(ctx, 'INVYTA', cx, H - 120, 6);

  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

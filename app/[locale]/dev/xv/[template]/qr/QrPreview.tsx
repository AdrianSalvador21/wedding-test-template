'use client';

import { useEffect, useState } from 'react';
import { loadXvTemplate } from '../../../../../../components/xv/registry';
import { albumPublicUrl } from '../../../../../../components/admin/album/AlbumQrCard';
import { XV_DEMOS } from '../../../../../../src/data/xvDemos';

// Spec 37/38 — dibuja la tarjeta con el mismo código que la descarga del panel y la muestra a escala.
export default function QrPreview({ templateId }: { templateId: string }) {
  const demo = XV_DEMOS[templateId];
  const [src, setSrc] = useState('');
  useEffect(() => {
    let url = '';
    loadXvTemplate(templateId)
      .then((mod) => mod.renderQrPng(demo, albumPublicUrl(demo.id, 'es', demo.eventType), 'es'))
      .then((blob) => {
      url = URL.createObjectURL(blob);
      setSrc(url);
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [templateId, demo]);
  return (
    <div style={{ minHeight: '100vh', background: '#E7E3DD', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '32px 16px', fontFamily: 'sans-serif' }}>
      <p style={{ margin: 0, fontSize: 13, color: '#6F6B66' }}>Tarjeta QR del álbum · 1200 × 1600 px (vista previa local)</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="Tarjeta QR del álbum" style={{ height: 'min(86vh, 1000px)', width: 'auto', maxWidth: '100%', boxShadow: '0 24px 60px rgba(17,17,17,.18)' }} /> : <p>Dibujando…</p>}
      {src && (
        <a href={src} download={`qr-album-${demo.id}.png`} style={{ fontSize: 13, color: '#111' }}>
          Descargar PNG
        </a>
      )}
    </div>
  );
}

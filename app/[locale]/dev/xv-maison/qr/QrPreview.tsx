'use client';

import { useEffect, useState } from 'react';
import { renderMaisonQrPng } from '../../../../../components/xv-maison/screens/albumCardMaison';
import { albumPublicUrl } from '../../../../../components/admin/album/AlbumQrCard';
import { mockXvMaisonDemo } from '../../../../../src/data/xvMaisonDemo';

// Spec 37 — dibuja la tarjeta con el mismo código que la descarga del panel y la muestra a escala.
export default function QrPreview() {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let url = '';
    renderMaisonQrPng(mockXvMaisonDemo, albumPublicUrl(mockXvMaisonDemo.id, 'es', mockXvMaisonDemo.eventType), 'es').then((blob) => {
      url = URL.createObjectURL(blob);
      setSrc(url);
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, []);
  return (
    <div style={{ minHeight: '100vh', background: '#E7E3DD', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '32px 16px', fontFamily: 'sans-serif' }}>
      <p style={{ margin: 0, fontSize: 13, color: '#6F6B66' }}>Tarjeta QR del álbum · 1200 × 1600 px (vista previa local)</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="Tarjeta QR del álbum de Valentina" style={{ height: 'min(86vh, 1000px)', width: 'auto', maxWidth: '100%', boxShadow: '0 24px 60px rgba(17,17,17,.18)' }} /> : <p>Dibujando…</p>}
      {src && (
        <a href={src} download="qr-album-xv-maison-demo.png" style={{ fontSize: 13, color: '#111' }}>
          Descargar PNG
        </a>
      )}
    </div>
  );
}

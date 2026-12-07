'use client';

import { useState } from 'react';
import EventDayPass from '../../../../../../components/eventDay/EventDayPass';
import { XV_DEMOS } from '../../../../../../src/data/xvDemos';
import type { FirebaseGuest, FirebaseTable, FirebaseVenueFixture } from '../../../../../../src/types/wedding';

// Spec 37/38 — datos de ejemplo del pase (los mismos del diseño aprobado): Ana, mesa 12, 4 personas y
// un salón de 16 mesas alrededor de la pista.
const now = new Date().toISOString();
const tables: FirebaseTable[] = Array.from({ length: 16 }, (_, i) => ({
  id: `t${i + 1}`,
  weddingId: 'xv-maison-demo',
  name: `Mesa ${i + 1}`,
  capacity: 10,
  posX: [80, 200, 600, 720][Math.floor(i / 4)],
  posY: 120 + (i % 4) * 110,
  createdAt: now,
  updatedAt: now,
}));
const fixtures: FirebaseVenueFixture[] = [
  { id: 'f1', weddingId: 'xv-maison-demo', type: 'dance_floor', label: 'Pista', posX: 400, posY: 280, width: 200, height: 140, createdAt: now, updatedAt: now },
  { id: 'f2', weddingId: 'xv-maison-demo', type: 'entrance', label: 'Entrada', posX: 400, posY: 560, width: 120, height: 30, createdAt: now, updatedAt: now },
];
const guest = {
  id: 'g1',
  weddingId: 'xv-maison-demo',
  guestId: 'ana',
  name: 'Ana Hernández',
  plusOneAllowed: true,
  guestCount: 4,
  language: 'es',
  rsvpStatus: 'confirmed',
  createdAt: now,
  updatedAt: now,
} as FirebaseGuest;

export default function PassPreview({ templateId }: { templateId: string }) {
  const demo = XV_DEMOS[templateId];
  const [open, setOpen] = useState(true);
  if (!open) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
        <button type="button" onClick={() => setOpen(true)} style={{ padding: '12px 20px', cursor: 'pointer' }}>
          Abrir el pase otra vez
        </button>
      </div>
    );
  }
  return (
    <EventDayPass
      wedding={demo}
      guest={guest}
      guestUrlId="ana"
      entryQrUrl="https://invyta.me/xv/xv-maison-demo?guest=ana"
      data={{
        loading: false,
        people: [
          { seatIndex: 0, name: 'Ana Hernández', table: tables[11] },
          { seatIndex: 1, name: 'Luis Hernández', table: tables[11] },
          { seatIndex: 2, name: null, table: tables[11] },
          { seatIndex: 3, name: null, table: tables[11] },
        ],
        tables,
        fixtures,
        highlightedTableIds: ['t12'],
      }}
      config={{ enabled: true, showTable: true, showFloorPlan: true, showAlbum: true }}
      onClose={() => setOpen(false)}
    />
  );
}

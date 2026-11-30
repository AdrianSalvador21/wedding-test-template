// Spec 34 — horarios iniciales de una boda. Los usan `createInitialWeddingData` y el perfil
// `wedding`; vive aparte para evitar una importación circular entre ambos.
export const WEDDING_DEFAULT_SCHEDULE = {
  ceremony: { time: '16:00', duration: 45 },
  reception: { time: '19:30', duration: 300 },
} as const;

'use client';

import React, { useEffect, useState } from 'react';
import { serif, sans } from '../../lib/brand';
import { QUOTE_MESSAGES, whatsappUrl } from '../../lib/contact';
import type { MarketingEvent } from '../../lib/marketing-content';
import { WRAP } from './ui';

// Spec 41 — navegación del sitio de marketing. Bodas · XV años · Diseños · Precios · Planners ·
// Preguntas | Eventos · Entrar + "Cotiza por WhatsApp". Desde 1024 px cabe en una línea.
// `overlay`: transparente con texto claro sobre la foto del hero, y marfil al bajar.
export const NAV_LINKS = [
  { href: '/bodas', label: 'Bodas' },
  { href: '/xv-anos', label: 'XV años' },
  { href: '/#bodas', label: 'Diseños' },
  { href: '/paquetes', label: 'Precios' },
  { href: '/wedding-planners', label: 'Planners' },
  { href: '/preguntas-frecuentes', label: 'Preguntas' },
];
export const NAV_SECONDARY = [
  { href: '/eventos', label: 'Eventos' },
  { href: '/login', label: 'Entrar' },
];

export const NAV_HEIGHT = 'h-[68px] lg:h-[84px]';

export default function SiteNav({
  active,
  overlay = false,
  event = 'bodas',
}: {
  active?: string;
  overlay?: boolean;
  event?: MarketingEvent;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlay]);

  const light = overlay && !scrolled && !open;
  const text = light ? 'text-[#F6F2EB]' : 'text-[#1B1916]';
  const dim = light ? 'text-[rgba(246,242,235,0.8)]' : 'text-[#6A6259]';
  const quote = whatsappUrl(QUOTE_MESSAGES[event]);

  const link = (item: { href: string; label: string }, secondary = false) => {
    const isActive = item.href === active;
    return (
      <a
        key={item.href}
        href={item.href}
        aria-current={isActive ? 'page' : undefined}
        className={`no-underline whitespace-nowrap py-1 border-b transition-opacity hover:opacity-70 ${
          isActive ? `${text} border-current` : `${secondary ? dim : text} border-transparent`
        }`}
      >
        {item.label}
      </a>
    );
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color] duration-300 border-b ${
        light ? 'bg-transparent border-transparent' : 'bg-[rgba(246,242,235,0.94)] backdrop-blur-[10px] border-[rgba(27,25,22,0.1)]'
      }`}
      style={sans}
    >
      <div className={`${WRAP} ${NAV_HEIGHT} flex items-center justify-between gap-6`}>
        <a href="/" className={`no-underline text-[30px] lg:text-[34px] font-semibold leading-none ${text}`} style={serif}>
          invyta
        </a>

        <nav aria-label="Principal" className="hidden lg:flex items-center gap-4 xl:gap-6 text-[14px] xl:text-[15px] font-medium">
          {NAV_LINKS.map((item) => link(item))}
          <span aria-hidden="true" className={`w-px h-[18px] ${light ? 'bg-[rgba(246,242,235,0.35)]' : 'bg-[rgba(27,25,22,0.25)]'}`} />
          {NAV_SECONDARY.map((item) => link(item, true))}
        </nav>

        <a
          href={quote}
          target="_blank"
          rel="noopener noreferrer"
          className={`hidden lg:inline-flex items-center min-h-[46px] px-[22px] rounded-full text-[15px] font-semibold no-underline whitespace-nowrap transition-colors ${
            light ? 'bg-[#F6F2EB] text-[#1B1916] hover:bg-white' : 'bg-[#1B1916] text-[#F6F2EB] hover:bg-[#3A352F]'
          }`}
        >
          Cotiza por WhatsApp
        </a>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          className={`lg:hidden flex items-center justify-center w-11 h-11 rounded-full border ${
            light ? 'border-[rgba(246,242,235,0.45)] text-[#F6F2EB]' : 'border-[rgba(27,25,22,0.2)] text-[#1B1916]'
          }`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav aria-label="Principal" className="lg:hidden bg-[#F6F2EB] border-t border-[rgba(27,25,22,0.08)] px-4 pt-4 pb-6 flex flex-col">
          {[...NAV_LINKS, ...NAV_SECONDARY].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={item.href === active ? 'page' : undefined}
              className={`no-underline py-3 border-b border-[rgba(27,25,22,0.08)] text-[17px] ${
                item.href === active ? 'font-semibold text-[#1B1916]' : 'font-medium text-[#3A352F]'
              }`}
            >
              {item.label}
            </a>
          ))}
          <a
            href={quote}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex items-center justify-center min-h-[52px] rounded-full bg-[#1B1916] text-[#F6F2EB] font-semibold no-underline"
          >
            Cotiza por WhatsApp
          </a>
        </nav>
      )}
    </header>
  );
}

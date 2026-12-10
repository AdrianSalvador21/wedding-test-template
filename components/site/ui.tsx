'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EVENT_THEME, M, serif, sans } from '../../lib/brand';

// Spec 41 — piezas base del sitio de marketing: marfil y tinta, Cormorant + Instrument Sans,
// un acento por evento y peso máximo 600. Diseño aprobado: canvas "Landing multievento v2".

export { EVENT_THEME, M, serif, sans };

export const WRAP = 'max-w-[1240px] mx-auto px-4 sm:px-8';



export function Eyebrow({ children, color = M.muted, className = '' }: { children: React.ReactNode; color?: string; className?: string }) {
  return (
    <span className={`block text-[12px] md:text-[13px] font-semibold tracking-[0.14em] uppercase ${className}`} style={{ ...sans, color }}>
      {children}
    </span>
  );
}

// Títulos de sección: Cormorant 500, grandes y con interlineado apretado.
export function H2({ children, className = '', as: Tag = 'h2', style }: { children: React.ReactNode; className?: string; as?: 'h2' | 'h3'; style?: React.CSSProperties }) {
  return (
    <Tag className={`m-0 font-medium text-[38px] md:text-[56px] leading-[1.04] tracking-[-0.01em] [text-wrap:balance] ${className}`} style={{ ...serif, ...style }}>
      {children}
    </Tag>
  );
}

type BtnVariant = 'dark' | 'light' | 'outline' | 'outlineLight' | 'accent';

export function Btn({
  children,
  href,
  external = false,
  variant = 'dark',
  accent,
  className = '',
}: {
  children: React.ReactNode;
  href: string;
  external?: boolean;
  variant?: BtnVariant;
  accent?: string; // color de fondo para la variante `accent`
  className?: string;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 min-h-[52px] px-7 rounded-full text-[15px] md:text-base font-semibold no-underline leading-none text-center transition-[transform,background-color,color,opacity] duration-200 hover:-translate-y-px active:translate-y-px';
  const variants: Record<BtnVariant, string> = {
    dark: 'bg-[#1B1916] text-[#F6F2EB] hover:bg-[#3A352F]',
    light: 'bg-[#F6F2EB] text-[#1B1916] hover:bg-white',
    outline: 'border border-[#1B1916] text-[#1B1916] hover:bg-[#1B1916] hover:text-[#F6F2EB]',
    outlineLight: 'border border-[rgba(246,242,235,0.6)] text-[#F6F2EB] hover:bg-[#F6F2EB] hover:text-[#1B1916]',
    accent: 'text-[#FBF8F3] hover:opacity-90',
  };
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={`${base} ${variants[variant]} ${className}`}
      style={{ ...sans, ...(variant === 'accent' ? { background: accent } : {}) }}
    >
      {children}
    </a>
  );
}

// Enlace con subrayado que se recoge al pasar el cursor.
export function TextLink({ children, href, external = false, className = '', color }: { children: React.ReactNode; href: string; external?: boolean; className?: string; color?: string }) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={`inline-block w-fit font-medium no-underline pb-[3px] bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat [background-size:100%_1px] [background-position:0_100%] transition-[background-size] duration-300 hover:[background-size:0_1px] hover:[background-position:100%_100%] ${className}`}
      style={{ ...sans, color }}
    >
      {children}
    </a>
  );
}

// Marco de celular con la captura real (proporción 640 × 1385: la portada se ve completa).
export function Phone({
  src,
  alt,
  width,
  className = '',
  priority = false,
  children,
}: {
  src?: string;
  alt?: string;
  width: number;
  className?: string;
  priority?: boolean;
  children?: React.ReactNode;
}) {
  const pad = Math.max(4, Math.round(width * 0.027));
  return (
    <div
      className={`bg-[#0E0D0B] shadow-[0_40px_70px_-34px_rgba(27,25,22,0.6)] ${className}`}
      style={{ width, padding: pad, borderRadius: Math.round(width * 0.145) }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          className="block w-full object-cover object-top"
          style={{ aspectRatio: '640 / 1385', borderRadius: Math.round(width * 0.12) }}
        />
      ) : (
        <div className="w-full overflow-hidden" style={{ aspectRatio: '640 / 1385', borderRadius: Math.round(width * 0.12) }}>
          {children}
        </div>
      )}
    </div>
  );
}

// Con "reducir movimiento" se sigue usando el mismo motion.div: el HTML del servidor ya trae
// opacity 0 y React no corrige estilos al hidratar, así que un <div> normal se quedaría invisible
// (pasaba en iPhone con esa opción activa). En ese caso solo se quita la duración.
const INSTANT = { duration: 0 };

// Entrada del hero: sube y aparece en cascada al cargar (respeta "reducir movimiento").
export function Enter({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? INSTANT : { duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

// Aparición de un bloque al entrar en pantalla (una vez).
export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  const shown = { opacity: 1, y: 0 };
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      {...(reduce ? { animate: shown } : { whileInView: shown })}
      viewport={{ once: true, margin: '-80px' }}
      transition={reduce ? INSTANT : { duration: 0.8, ease: [0.2, 0.7, 0.2, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

// Lista de preguntas con <details> nativo: las respuestas están en el HTML inicial.
export function FaqDetails({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="border-t border-[rgba(27,25,22,0.2)]">
      {items.map((item, index) => (
        <details key={item.question} open={index === 0} className="group border-b border-[rgba(27,25,22,0.2)] py-5 md:py-[22px]">
          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex justify-between items-start gap-4 text-[17px] md:text-lg font-semibold text-[#1B1916]" style={sans}>
            <span>{item.question}</span>
            <span aria-hidden="true" className="text-2xl leading-none transition-transform duration-200 group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-3 mb-0 text-[16px] leading-[1.6] text-[#6A6259]" style={sans}>
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}

export function WhatsAppIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={`flex-shrink-0 ${className}`}>
      <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 001.8-1.2 2.2 2.2 0 00.1-1.3c0-.1-.2-.2-.5-.3z" />
    </svg>
  );
}

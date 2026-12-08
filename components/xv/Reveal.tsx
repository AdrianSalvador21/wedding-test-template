'use client';

import { motion, useInView, useReducedMotion, type Variants } from 'framer-motion';
import { useRef } from 'react';
import type React from 'react';

// Spec 37 — efectos de entrada de los templates de XV. Mismos valores que V2Reveal/V2Stagger de
// las bodas (components/sections-v2/ui.tsx): subir 22 px con fundido en 0.8 s, curva
// [0.19, 1, 0.22, 1], cascada de 0.1 s, una sola vez y 80 px antes de entrar a la pantalla.
// Con "reducir movimiento", solo fundido.
const EASE = [0.19, 1, 0.22, 1] as const;
const VIEWPORT = { once: true, margin: '0px 0px -80px 0px' } as const;

const reveal: Variants = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0 } };
const fade: Variants = { hidden: { opacity: 0 }, show: { opacity: 1 } };
const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } } };

const tags = {
  div: motion.div,
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  figure: motion.figure,
  blockquote: motion.blockquote,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  dl: motion.dl,
  article: motion.article,
  span: motion.span,
  a: motion.a,
  form: motion.form,
} as const;

export type XvTag = keyof typeof tags;

type Props = {
  children?: React.ReactNode;
  as?: XvTag;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  id?: string;
  href?: string;
  target?: string;
  rel?: string;
  noValidate?: boolean;
} & Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'className' | 'style' | 'id' | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'>;

export function XvReveal({ children, as = 'div', className, style, delay = 0, ...rest }: Props) {
  const reduce = useReducedMotion();
  const Tag = tags[as] as typeof motion.div;
  return (
    <Tag
      {...(rest as Record<string, unknown>)}
      className={className}
      style={style}
      variants={reduce ? fade : reveal}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      transition={reduce ? { duration: 0.3, delay } : { duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
}

export function XvStagger({ children, as = 'div', className, style, ...rest }: Props) {
  const Tag = tags[as] as typeof motion.div;
  return (
    <Tag {...(rest as Record<string, unknown>)} className={className} style={style} variants={stagger} initial="hidden" whileInView="show" viewport={VIEWPORT}>
      {children}
    </Tag>
  );
}

export function XvStaggerItem({ children, as = 'div', className, style, ...rest }: Props) {
  const reduce = useReducedMotion();
  const Tag = tags[as] as typeof motion.div;
  return (
    <Tag
      {...(rest as Record<string, unknown>)}
      className={className}
      style={style}
      variants={reduce ? fade : reveal}
      transition={reduce ? { duration: 0.3 } : { duration: 0.8, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

// Entrada al montar (portadas y pantallas completas): no espera al scroll. `show` permite
// retrasarla mientras un overlay tapa la portada, igual que HeroV2. Spec 40 — `inView` además espera a
// que el elemento esté en pantalla (portadas altas: lo que queda debajo del pliegue no se anima a
// escondidas). Apagado por defecto: XV y bodas no cambian.
export function XvEnter({ children, as = 'div', className, style, delay = 0, show = true, inView = false, duration = 0.8, ...rest }: Props & { show?: boolean; inView?: boolean; duration?: number }) {
  const reduce = useReducedMotion();
  const Tag = tags[as] as typeof motion.div;
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, VIEWPORT);
  const go = show && (!inView || seen);
  return (
    <Tag
      {...(rest as Record<string, unknown>)}
      ref={ref}
      className={className}
      style={style}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 22 }}
      animate={go ? (reduce ? { opacity: 1 } : { opacity: 1, y: 0 }) : undefined}
      transition={reduce ? { duration: 0.3, delay } : { duration, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
}

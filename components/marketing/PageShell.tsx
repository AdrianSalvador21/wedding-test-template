import React from 'react';
import SiteNav from '../site/SiteNav';
import SiteFooter from '../site/SiteFooter';
import { sans } from '../../lib/brand';
import type { MarketingEvent } from '../../lib/marketing-content';

// Marco común de las páginas de marketing: navegación, migas de pan, contenido y pie.
// `active` es el href de la navegación que corresponde a la página (ver components/site/SiteNav.tsx).
// Spec 41: sistema visual marfil y tinta; `event` elige el mensaje del botón "Cotiza por WhatsApp".
export default function PageShell({
  active,
  crumbs,
  event,
  children,
}: {
  active: string;
  crumbs: { name: string; path?: string }[];
  event?: MarketingEvent;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F6F2EB] text-[#1B1916]" style={sans}>
      <SiteNav active={active} event={event} />
      <div className="pt-[68px] lg:pt-[84px]">
        <nav aria-label="Migas de pan" className="max-w-[1240px] mx-auto px-4 sm:px-8 h-14 flex items-center">
          <ol className="flex flex-wrap items-center gap-2.5 text-[13px] text-[#6A6259] m-0 p-0 list-none">
            <li>
              <a href="/" className="no-underline text-[#6A6259] hover:text-[#1B1916]">
                Inicio
              </a>
            </li>
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;
              return (
                <li key={crumb.name} className="flex items-center gap-2.5">
                  <span aria-hidden="true">›</span>
                  {isLast || !crumb.path ? (
                    <span aria-current={isLast ? 'page' : undefined} className="font-semibold text-[#1B1916]">
                      {crumb.name}
                    </span>
                  ) : (
                    <a href={crumb.path} className="no-underline text-[#6A6259] hover:text-[#1B1916]">
                      {crumb.name}
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
        <main>{children}</main>
        <SiteFooter />
      </div>
    </div>
  );
}

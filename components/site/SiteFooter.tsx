import React from 'react';
import { serif, sans } from '../../lib/brand';
import { SITE } from '../../lib/site';
import { whatsappUrl, DEFAULT_WHATSAPP_MESSAGE } from '../../lib/contact';

// Spec 41 — pie del sitio de marketing (home, páginas por evento y PageShell).
const linkClass = 'no-underline text-[#B8AFA3] hover:text-white transition-colors';

export default function SiteFooter() {
  return (
    <footer className="bg-[#1B1916] text-[#B8AFA3] px-4 sm:px-8 pt-16 md:pt-[72px] pb-10 border-t border-[rgba(246,242,235,0.08)]" style={sans}>
      <div className="max-w-[1176px] mx-auto flex flex-col gap-12">
        <div className="grid grid-cols-2 md:grid-cols-[1.3fr_1fr_1fr_1fr] gap-x-8 gap-y-10 text-[15px]">
          <div className="col-span-2 md:col-span-1 flex flex-col gap-2.5">
            <span className="text-[34px] font-semibold leading-none text-[#F6F2EB]" style={serif}>
              invyta
            </span>
            <span>Invitaciones digitales hechas en México.</span>
          </div>
          <nav aria-label="Invitaciones" className="flex flex-col gap-2.5">
            <span className="font-semibold text-[#F6F2EB]">Invitaciones</span>
            <a href="/bodas" className={linkClass}>
              Bodas
            </a>
            <a href="/xv-anos" className={linkClass}>
              XV años
            </a>
            <a href="/eventos" className={linkClass}>
              Eventos
            </a>
            <a href="/album-de-fotos" className={linkClass}>
              Álbum de fotos
            </a>
          </nav>
          <nav aria-label="Ayuda" className="flex flex-col gap-2.5">
            <span className="font-semibold text-[#F6F2EB]">Ayuda</span>
            <a href="/paquetes" className={linkClass}>
              Precios
            </a>
            <a href="/preguntas-frecuentes" className={linkClass}>
              Preguntas frecuentes
            </a>
            <a href="/wedding-planners" className={linkClass}>
              Planners de eventos
            </a>
            <a href="/guias/que-lleva-una-invitacion-de-xv-anos" className={linkClass}>
              Guías de XV años
            </a>
          </nav>
          <div className="flex flex-col gap-2.5">
            <span className="font-semibold text-[#F6F2EB]">Contacto</span>
            <a href={whatsappUrl(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener noreferrer" className={linkClass}>
              WhatsApp
            </a>
            <a href={`mailto:${SITE.email}`} className={linkClass}>
              {SITE.email}
            </a>
            <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Instagram
            </a>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 text-[13px] border-t border-[rgba(246,242,235,0.12)] pt-6">
          <span>&copy; {new Date().getFullYear()} Invyta</span>
          <a href="/aviso-de-privacidad" className={linkClass}>
            Aviso de privacidad
          </a>
        </div>
      </div>
    </footer>
  );
}

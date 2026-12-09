import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageShell from '../../../components/marketing/PageShell';
import JsonLd from '../../../components/seo/JsonLd';
import { Btn } from '../../../components/site/ui';
import { serif } from '../../../lib/brand';
import { QUOTE_MESSAGES, whatsappUrl } from '../../../lib/contact';
import { GUIDES, getGuide } from '../../../lib/guides';
import { pageMetadata } from '../../../lib/page-metadata';
import { breadcrumbSchema } from '../../../lib/seo-schema';
import { SITE, absoluteUrl } from '../../../lib/site';

// Spec 41 — guías SEO de XV años. Contenido en lib/guides.ts.
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const guide = getGuide(params.slug);
  if (!guide) return {};
  return pageMetadata({ title: `${guide.title} | Invyta`, description: guide.description, path: `/guias/${guide.slug}` });
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const guide = getGuide(params.slug);
  if (!guide) notFound();
  const path = `/guias/${guide.slug}`;
  const others = GUIDES.filter((g) => g.slug !== guide.slug);
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.h1,
    description: guide.description,
    inLanguage: 'es-MX',
    dateModified: guide.lastModified,
    mainEntityOfPage: absoluteUrl(path),
    author: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    publisher: { '@id': `${SITE.url}/#organization` },
  };

  return (
    <PageShell active="/xv-anos" event="xv" crumbs={[{ name: 'XV años', path: '/xv-anos' }, { name: guide.title }]}>
      <JsonLd data={[breadcrumbSchema([{ name: 'XV años', path: '/xv-anos' }, { name: guide.title, path }]), article]} />
      <article className="max-w-[760px] mx-auto px-4 sm:px-8 pt-8 md:pt-12 pb-20 md:pb-28 flex flex-col gap-10">
        <header className="flex flex-col gap-5">
          <span className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#8C3F52]">Guía de XV años</span>
          <h1 className="m-0 text-[42px] md:text-[64px] leading-[1.02] tracking-[-0.015em] font-medium" style={serif}>
            {guide.h1}
          </h1>
          <p className="m-0 text-[18px] md:text-[20px] leading-[1.6] text-[#4A4440]">{guide.intro}</p>
        </header>
        {guide.sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-4 pt-8 border-t border-[rgba(27,25,22,0.14)]">
            <h2 className="m-0 text-[28px] md:text-[36px] leading-[1.1] font-medium" style={serif}>
              {section.heading}
            </h2>
            {section.paragraphs.map((p) => (
              <p key={p} className="m-0 text-[17px] leading-[1.7] text-[#2E2A26]">
                {p}
              </p>
            ))}
          </section>
        ))}
        <aside data-track-location="cta" className="bg-[#F2E5E3] rounded-lg p-7 md:p-9 flex flex-col gap-4">
          <h2 className="m-0 text-[28px] md:text-[34px] leading-[1.1] font-medium" style={serif}>
            ¿Ya tienes fecha para tus XV?
          </h2>
          <p className="m-0 text-[16px] text-[#6B4A50]">Conoce los cuatro diseños de XV años con confirmación, padrinos, itinerario y pase con QR.</p>
          <div className="flex flex-wrap gap-4 items-center">
            <Btn href="/xv-anos" variant="accent" accent="#8C3F52">
              Ver invitaciones de XV
            </Btn>
            <Btn href={whatsappUrl(QUOTE_MESSAGES.xv)} external variant="outline">
              Cotiza por WhatsApp
            </Btn>
          </div>
        </aside>
        <nav aria-label="Más guías" className="flex flex-col gap-3">
          <span className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#6A6259]">Más guías</span>
          {others.map((g) => (
            <a key={g.slug} href={`/guias/${g.slug}`} className="text-[18px] text-[#1B1916] no-underline border-b border-[rgba(27,25,22,0.14)] pb-3">
              {g.title}
            </a>
          ))}
        </nav>
      </article>
    </PageShell>
  );
}

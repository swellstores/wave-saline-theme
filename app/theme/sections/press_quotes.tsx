import { Container, Eyebrow, Heading, sectionColours } from 'ui-kit';
import type { ImageData, SiteInfo, Translate } from 'ui-kit';

// What the press (or customers) said, in the merchant's own words: each quote large in the heading face, with its
// source as a name or a logo, and a link to the article when there is one. Side by side on wide screens, a row that
// swipes on a phone. Empty by default: nothing shows until the merchant adds real quotes.
export const schema = {
  label: 'Press quotes',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'As seen in' },
    { id: 'heading', type: 'text', label: 'Heading' },
    {
      id: 'quotes', type: 'list', label: 'Quotes', max: 6,
      item: [
        { id: 'quote', type: 'textarea', label: 'Quote' },
        { id: 'source', type: 'text', label: 'Source', help: 'A publication or a name.' },
        { id: 'logo', type: 'image', label: 'Logo', help: 'Shown in place of the name.' },
        { id: 'href', type: 'url', label: 'Link to the article' },
      ],
      default: [],
    },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'blush', 'sea', 'white'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Quote = { quote?: string; source?: string; logo?: ImageData | null; href?: string };
type Props = {
  t: Translate; site?: SiteInfo; eyebrow?: string; heading?: string; quotes?: Quote[]; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const toneOf = (tone?: string) => (tone === 'blush' ? 'var(--uk-color-muted-bg)' : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : undefined);

// A publication's logo at one height, never cropped.
function Logo({ logo, name }: { logo: ImageData; name: string }) {
  return <img src={logo.url} alt={name} loading="lazy" decoding="async" style={{ display: 'block', height: 28, width: 'auto', maxWidth: 160, objectFit: 'contain' }} />;
}

export default function PressQuotes(p: Props) {
  const quotes = (Array.isArray(p.quotes) ? p.quotes : []).filter((q) => q && typeof q.quote === 'string' && q.quote.trim());
  if (!quotes.length) return null;
  const across = Math.max(1, Math.min(3, quotes.length));
  return (
    <section style={{ padding: 'var(--uk-section-sm) 0', background: toneOf(p.tone), ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading ? (
          <div style={{ marginBottom: 'var(--uk-space-6)', textAlign: 'center' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading level={2} size="lg">{p.heading}</Heading> : null}
          </div>
        ) : null}
        <ul style={{ position: 'relative', display: 'grid', gridAutoFlow: 'column', gridAutoColumns: `max(calc((100% - ${across - 1} * 32px) / ${across}), min(84%, 340px))`, gap: 32, overflowX: 'auto', scrollSnapType: 'x mandatory', margin: 0, padding: '0 0 var(--uk-space-3)', listStyle: 'none' }}>
          {quotes.map((q, i) => {
            const logo = q.logo && typeof q.logo === 'object' && q.logo.url ? q.logo : null;
            return (
              <li key={i} style={{ minWidth: 0, scrollSnapAlign: 'start' }}>
                <figure style={{ display: 'grid', gap: 'var(--uk-space-4)', height: '100%', margin: 0, padding: 'var(--uk-space-5) 0 0', borderTop: '1px solid var(--uk-color-line-strong)', alignContent: 'space-between' }}>
                  <blockquote style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(22px, 2.2vw, 28px)', lineHeight: 1.25, color: 'var(--uk-color-heading)' }}>
                    <p style={{ margin: 0 }}>{`“${q.quote!.trim()}”`}</p>
                  </blockquote>
                  {logo || q.source ? (
                    <figcaption style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>
                      {q.href ? (
                        <a href={q.href} style={{ color: 'inherit', textDecoration: 'none' }}>
                          {logo ? <Logo logo={logo} name={q.source || logo.alt || ''} /> : q.source}
                        </a>
                      ) : logo ? <Logo logo={logo} name={q.source || logo.alt || ''} /> : q.source}
                    </figcaption>
                  ) : null}
                </figure>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

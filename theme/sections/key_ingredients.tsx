import { Container, Eyebrow, Heading, Icon, Image, sectionColours } from 'ui-kit';
import type { ImageData, PageData, ProductData, SiteInfo, Translate } from 'ui-kit';

// A product's key ingredients, from its own attribute (default "Key ingredients": "Niacinamide 10%", "Zinc PCA 1%"): a
// card per ingredient with its strength when the value names one, and, when the merchant's ingredient glossary page (a
// content page whose headings are ingredient names) has an entry for it, the entry's first lines, its photo and a link to
// it: side by side (at most four to a row), a row that swipes on a phone. Under them the concerns it targets (links to the
// products filtered by each, from the attribute's own filter) and what it is free from. Nothing when the product has none
// of these attributes.
export const schema = {
  label: 'Key ingredients',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'What\'s inside' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Key ingredients' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'attribute', type: 'text', label: 'Key ingredients attribute', default: 'Key ingredients' },
    { id: 'glossary', type: 'content_page', label: 'Ingredient glossary page' },
    { id: 'concern_attribute', type: 'text', label: 'Concerns attribute', help: 'Shown as links.', default: 'Concern' },
    { id: 'free_from_attribute', type: 'text', label: 'Free-from attribute', default: 'Free from' },
    { id: 'tone', type: 'select', label: 'Background', options: ['blush', 'page', 'sea', 'white'], default: 'blush' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null; glossary?: PageData | null;
  eyebrow?: string; heading?: string; intro?: string; attribute?: string; concern_attribute?: string; free_from_attribute?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};
type Entry = { name: string; id: string; text: string[]; image: ImageData | null };
type Card = { key: string; name: string; strength: string; text: string; image: ImageData | null; href: string };

const words = (s: string | undefined): string[] => (s ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
const attrOf = (p: ProductData, names: string[]) => (p.attributes ?? []).find((a) => names.includes(a.name.trim().toLowerCase()) || names.includes(a.id.toLowerCase()));
const toneOf = (tone?: string) => (tone === 'page' ? undefined : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : 'var(--uk-color-muted-bg)');
// An entry's anchor: its name in lowercase letters and digits joined by hyphens (the glossary page gives its entries the same ids).
function slug(s: string): string {
  const x = s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return /^[a-z]/.test(x) ? x : `i-${x || 'entry'}`;
}
// "Niacinamide 10%", "10% Niacinamide" or "Retinol (0.3%)": the name and the strength apart.
function split(value: string): { name: string; strength: string } {
  const after = /^(.*?)[\s,:(–-]*(\d+(?:[.,]\d+)?\s?%)\)?\s*$/.exec(value);
  if (after && after[1].trim()) return { name: after[1].trim(), strength: after[2].replace(/\s/g, '') };
  const before = /^(\d+(?:[.,]\d+)?\s?%)\s+(.+)$/.exec(value);
  if (before) return { name: before[2].trim(), strength: before[1].replace(/\s/g, '') };
  return { name: value.trim(), strength: '' };
}
// The glossary page's entries: each heading names one (a lone letter is a divider), its paragraphs and first image follow.
function entriesOf(page: PageData | null | undefined): Entry[] {
  const out: Entry[] = [];
  let open: Entry | null = null;
  for (const b of Array.isArray(page?.content) ? page!.content : []) {
    if (!b || typeof b.text !== 'string') continue;
    if (b.kind === 'h') {
      const name = b.text.trim();
      open = name && !/^[\p{L}#]$/u.test(name) ? { name, id: slug(name), text: [], image: null } : null;
      if (open) out.push(open);
    } else if (open) {
      if (b.kind === 'img' && b.image && !open.image) open.image = b.image;
      else if ((b.kind === 'p' || b.kind === 'li' || b.kind === 'quote') && b.text.trim()) open.text.push(b.text.trim());
    }
  }
  return out;
}
function RowLabel({ text }: { text: string }) {
  return <span style={{ marginInlineEnd: 4, fontSize: 11.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{text}</span>;
}
const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n) > n * 0.6 ? s.lastIndexOf(' ', n) : n).trim()}…`);

export default function KeyIngredients(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return null;
  const key = attrOf(item, words(p.attribute));
  const concern = attrOf(item, words(p.concern_attribute));
  const free = attrOf(item, words(p.free_from_attribute));
  if (!key && !concern && !free) return null;
  const glossary = p.glossary && typeof p.glossary === 'object' ? p.glossary : null;
  const entries = entriesOf(glossary);
  // the cards: side by side, at most four to a row, and a row that swipes on a phone
  const cards: Card[] = (key?.values ?? []).map((v, i) => {
    const { name, strength } = split(v);
    const entry = entries.find((e) => e.name.toLowerCase() === name.toLowerCase() || e.id === slug(name));
    return {
      key: `${name}-${i}`, name, strength, text: entry ? clip(entry.text.join(' '), 170) : '', image: entry?.image ?? null,
      href: entry && glossary ? `${glossary.url}#${entry.id}` : '',
    };
  });

  const across = Math.max(2, Math.min(4, cards.length));
  return (
    <section style={{ padding: 'var(--uk-section-sm) 0', background: toneOf(p.tone), ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || p.intro ? (
          <div style={{ maxWidth: 640, marginBottom: 'var(--uk-space-6)' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading level={2} size="lg">{p.heading}</Heading> : null}
            {p.intro ? <p style={{ margin: 'var(--uk-space-2) 0 0', color: 'var(--uk-color-text-muted)' }}>{p.intro}</p> : null}
          </div>
        ) : null}
        {cards.length ? (
          <ul style={{ position: 'relative', display: 'grid', gridAutoFlow: 'column', gridAutoColumns: `max(calc((100% - ${across - 1} * 24px) / ${across}), min(80%, 280px))`, gap: 24, overflowX: 'auto', scrollSnapType: 'x mandatory', margin: 0, padding: '0 0 var(--uk-space-3)', listStyle: 'none' }}>
            {cards.map((c) => (
              <li key={c.key} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--uk-space-4)', minWidth: 0, scrollSnapAlign: 'start', padding: 'var(--uk-space-4) var(--uk-space-4) var(--uk-space-5)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)' }}>
                <div className="uk-media" style={{ aspectRatio: '1 / 1', borderRadius: '999px 999px var(--uk-radius-md) var(--uk-radius-md)', background: 'var(--uk-color-accent-soft)' }}>
                  {c.image ? (
                    <Image image={c.image} alt="" sizes="(max-width: 900px) 50vw, 300px" />
                  ) : (
                    <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%', paddingTop: '12%', fontFamily: 'var(--uk-font-heading)', fontSize: c.strength ? 'clamp(40px, 5vw, 60px)' : 'clamp(56px, 7vw, 84px)', lineHeight: 1, color: 'var(--uk-color-accent)' }}>
                      {c.strength || c.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <h3 style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 10px', margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.1, color: 'var(--uk-color-heading)' }}>
                    {c.name}
                    {c.strength ? <span style={{ padding: '3px 9px', borderRadius: 999, background: 'var(--uk-color-accent)', color: 'var(--uk-color-on-accent)', fontFamily: 'var(--uk-font-body)', fontSize: 12, fontWeight: 700, letterSpacing: '.04em', lineHeight: 1.3 }}>{c.strength}</span> : null}
                  </h3>
                  {c.text ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', lineHeight: 1.6, color: 'var(--uk-color-text-muted)' }}>{c.text}</p> : null}
                </div>
                {c.href ? (
                  <a className="uk-link" href={c.href} style={{ alignSelf: 'flex-start', marginTop: 'auto' }}>
                    {t('ingredients.about', { name: c.name })}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {concern || free ? (
          <div style={{ display: 'grid', gap: 'var(--uk-space-3)', marginTop: cards.length ? 'var(--uk-space-6)' : 0 }}>
            {concern ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <RowLabel text={t('ingredients.targets')} />
                {concern.values.map((v) => (
                  <a
                    key={v} href={`/products?filter_${encodeURIComponent(concern.id)}=${encodeURIComponent(v)}`}
                    style={{ display: 'inline-flex', alignItems: 'center', minHeight: 34, padding: '0 14px', borderRadius: 'var(--uk-radius-pill)', border: 'var(--uk-border-width, 1px) solid var(--uk-color-line-strong)', background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', fontSize: 13.5, textDecoration: 'none' }}
                  >
                    {v}
                  </a>
                ))}
              </div>
            ) : null}
            {free ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <RowLabel text={t('ingredients.free_from')} />
                {free.values.map((v) => (
                  <span key={v} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 34, padding: '0 14px', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', fontSize: 13.5 }}>
                    <span style={{ display: 'inline-grid', color: 'var(--uk-color-success, #2b7350)' }}><Icon name="check" size={14} /></span>
                    {v}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}

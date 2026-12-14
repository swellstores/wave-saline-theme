import { Container, Eyebrow, Heading, Icon, Image, sectionColours } from 'ui-kit';
import type { ImageData, PageData, SiteInfo, Translate } from 'ui-kit';

// A few ingredients from the merchant's glossary page (a content page whose headings name ingredients), each in an arch
// with its photo (the entry's first image; its initial on a tint when it has none), its first lines and a link to the
// products that have it: side by side on wide screens, a row that swipes on a phone. The merchant names which ones (else
// the page's first entries). Nothing without the page or its entries, so the band never shows ingredients the store
// hasn't written about.
export const schema = {
  label: 'Ingredient spotlight',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'Ingredient focus' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Know what goes on your skin' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'glossary', type: 'content_page', label: 'Ingredient glossary page' },
    { id: 'names', type: 'text', label: 'Ingredients to show', help: 'Separate names with commas. Leave empty to show the first ones.' },
    { id: 'count', type: 'select', label: 'How many', options: ['3', '4'], default: '3' },
    { id: 'filter_id', type: 'text', label: 'Key ingredients filter id', help: 'Leave empty to search instead.' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'blush', 'sea', 'white'], default: 'sea' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; glossary?: PageData | null; eyebrow?: string; heading?: string; intro?: string; names?: string; count?: string; filter_id?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};
type Entry = { name: string; id: string; text: string[]; image: ImageData | null; href: string; shop: string };

const toneOf = (tone?: string) => (tone === 'blush' ? 'var(--uk-color-muted-bg)' : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : undefined);
function slug(s: string): string {
  const x = s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return /^[a-z]/.test(x) ? x : `i-${x || 'entry'}`;
}
const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n) > n * 0.6 ? s.lastIndexOf(' ', n) : n).trim()}…`);

export default function IngredientSpotlight(p: Props) {
  const { t } = p;
  const page = p.glossary && typeof p.glossary === 'object' ? p.glossary : null;
  if (!page) return null;
  const filter = /^[A-Za-z0-9_-]{1,64}$/.test(p.filter_id ?? '') ? p.filter_id! : '';
  const all: Entry[] = [];
  let open: Entry | null = null;
  for (const b of Array.isArray(page.content) ? page.content : []) {
    if (!b || typeof b.text !== 'string') continue;
    if (b.kind === 'h') {
      const name = b.text.trim();
      const skip = !name || /^[\p{L}#]$/u.test(name) || name.toLowerCase() === page.title.trim().toLowerCase();
      const q = encodeURIComponent(name);
      open = skip ? null : { name, id: slug(name), text: [], image: null, href: `${page.url}#${slug(name)}`, shop: filter ? `/products?filter_${filter}=${q}` : `/search?q=${q}` };
      if (open) all.push(open);
    } else if (open) {
      if (b.kind === 'img' && b.image && !open.image) open.image = b.image;
      else if ((b.kind === 'p' || b.kind === 'li') && b.text.trim()) open.text.push(b.text.trim());
    }
  }
  const wanted = (p.names ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
  const max = p.count === '4' ? 4 : 3;
  const picked = (wanted.length ? wanted.map((w) => all.find((e) => e.name.toLowerCase() === w || e.id === slug(w))).filter((e): e is Entry => !!e) : all).slice(0, max);
  if (!picked.length) return null;
  const photos = picked.some((e) => e.image);

  return (
    <section style={{ padding: 'var(--uk-section-md) 0', background: toneOf(p.tone), ...sectionColours(p) }}>
      <Container>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 'var(--uk-space-3) var(--uk-space-6)', marginBottom: 'var(--uk-space-7)' }}>
          <div style={{ maxWidth: 620 }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading level={2} size="lg">{p.heading}</Heading> : null}
            {p.intro ? <p style={{ margin: 'var(--uk-space-2) 0 0', color: 'var(--uk-color-text-muted)' }}>{p.intro}</p> : null}
          </div>
          <a className="uk-link" href={page.url} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {t('ingredients.all')}
            <Icon name="arrow" size={16} />
          </a>
        </div>
        <ul style={{ position: 'relative', display: 'grid', gridAutoFlow: 'column', gridAutoColumns: max === 4 ? 'max(calc((100% - 3 * 32px) / 4), min(78%, 300px))' : 'max(calc((100% - 2 * 32px) / 3), min(78%, 300px))', gap: 'var(--uk-space-6)', overflowX: 'auto', scrollSnapType: 'x mandatory', margin: 0, padding: '0 0 var(--uk-space-3)', listStyle: 'none' }}>
          {picked.map((e) => (
            <li key={e.id} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--uk-space-4)', minWidth: 0, scrollSnapAlign: 'start' }}>
              <a href={e.href} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ aspectRatio: photos ? '4 / 5' : '1 / 1', borderRadius: '999px 999px var(--uk-radius-image, 18px) var(--uk-radius-image, 18px)', background: e.image ? undefined : 'var(--uk-color-surface)', textDecoration: 'none' }}>
                {e.image ? <Image image={e.image} alt="" sizes="(max-width: 900px) 78vw, 400px" /> : (
                  <span style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%', paddingTop: '10%', fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(72px, 9vw, 112px)', lineHeight: 1, color: 'var(--uk-color-accent)' }}>{e.name.slice(0, 1).toUpperCase()}</span>
                )}
              </a>
              <div style={{ display: 'grid', gap: 'var(--uk-space-2)' }}>
                <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-md)', lineHeight: 1.05, color: 'var(--uk-color-heading)' }}>
                  <a href={e.href} style={{ color: 'inherit', textDecoration: 'none' }}>{e.name}</a>
                </h3>
                {e.text.length ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', lineHeight: 1.65, color: 'var(--uk-color-text-muted)' }}>{clip(e.text.join(' '), 160)}</p> : null}
                <a className="uk-link" href={e.shop} rel="nofollow" style={{ justifySelf: 'start', marginTop: 4 }}>{t('ingredients.shop', { name: e.name })}</a>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

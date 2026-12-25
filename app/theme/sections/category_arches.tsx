import { Container, Eyebrow, Heading, Icon, Image, sectionColours } from 'ui-kit';
import type { CollectionData, SiteInfo, Translate } from 'ui-kit';

// The store's categories as photo tiles in arches (or circles, or rounded squares), each with its name: a row that swipes
// on a phone, or a grid. Photos come from the categories; without one, the theme's art with the category's initial.
// The list marked as the categories page's own has the page's heading (h1) and says so when there are no categories.
export const schema = {
  label: 'Category arches',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Shop by category' },
    { id: 'link_label', type: 'text', label: 'Link label', default: 'All categories' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/categories' },
    { id: 'collections', type: 'collection_list', label: 'Categories', max: 24, default: { from: 'top', limit: 6 } },
    { id: 'shape', type: 'select', label: 'Tile shape', options: ['arch', 'circle', 'rounded'], default: 'arch' },
    { id: 'layout', type: 'select', label: 'Layout', help: 'Row shows one line that swipes on a phone.', options: ['row', 'grid'], default: 'row' },
    { id: 'page_list', type: 'select', label: 'The categories page\'s own list', help: 'Its heading is the page\'s.', options: ['no', 'yes'], default: 'no' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'blush', 'sea', 'white'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// A tile's photo zooms slowly and its name underlines on hover or focus (theme section styles; no zoom when motion is reduced).
export const styles = `
& .arch-tile:hover .arch-name, & .arch-tile:focus-visible .arch-name { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
@media (prefers-reduced-motion: no-preference) {
  & .arch-tile .uk-media > img { transition: transform .7s cubic-bezier(.2, .7, .2, 1); }
  & .arch-tile:hover .uk-media > img, & .arch-tile:focus-visible .uk-media > img { transform: scale(1.05); }
}
`;

type Props = {
  t: Translate; site?: SiteInfo; collections?: CollectionData[] | null;
  eyebrow?: string; heading?: string; link_label?: string; link_href?: string; shape?: string; layout?: string; page_list?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const toneOf = (tone?: string) => (tone === 'blush' ? 'var(--uk-color-muted-bg)' : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : undefined);
const radiusOf = (shape?: string) => (shape === 'circle' ? '999px' : shape === 'rounded' ? 'var(--uk-radius-lg)' : '999px 999px var(--uk-radius-image, 18px) var(--uk-radius-image, 18px)');

// One category: its photo in the tile, its name under it (an h2 or an h3 under the section's heading).
function Tile({ c, level, shape, row }: { c: CollectionData; level: 2 | 3; shape?: string; row: boolean }) {
  return (
    <li style={{ minWidth: 0, scrollSnapAlign: row ? 'start' : undefined }}>
      <a className="arch-tile" href={c.url} style={{ display: 'grid', gap: 'var(--uk-space-3)', justifyItems: 'center', color: 'inherit', textDecoration: 'none' }}>
        <span className="uk-media" style={{ width: '100%', aspectRatio: shape === 'circle' ? '1 / 1' : '4 / 5', borderRadius: radiusOf(shape) }}>
          {c.image ? <Image image={c.image} alt="" sizes="(max-width: 900px) calc(45vw - 44px), 220px" /> : <Icon name="sparkle" size={40} />}
          {!c.image ? (
            <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(40px, 6vw, 64px)', color: 'var(--uk-color-accent)' }}>{c.name.slice(0, 1).toUpperCase()}</span>
          ) : null}
        </span>
        {level === 3
          ? <h3 className="arch-name" style={{ margin: 0, fontFamily: 'var(--uk-font-body)', fontSize: 'var(--uk-text-md)', fontWeight: 600, lineHeight: 1.3, letterSpacing: 0, textAlign: 'center', color: 'var(--uk-color-ink)' }}>{c.name}</h3>
          : <h2 className="arch-name" style={{ margin: 0, fontFamily: 'var(--uk-font-body)', fontSize: 'var(--uk-text-md)', fontWeight: 600, lineHeight: 1.3, letterSpacing: 0, textAlign: 'center', color: 'var(--uk-color-ink)' }}>{c.name}</h2>}
      </a>
    </li>
  );
}

export default function CategoryArches(p: Props) {
  const { t, site } = p;
  const items = Array.isArray(p.collections) ? p.collections.filter((c) => c && typeof c.url === 'string') : [];
  const own = p.page_list === 'yes' && site?.page.kind === 'categories';
  if (!items.length && !own) return null;
  const level = p.heading && !own ? 3 : 2;
  const row = p.layout !== 'grid' && !own;

  return (
    <section style={{ overflowWrap: 'anywhere', padding: own ? 'var(--uk-space-7) 0 var(--uk-section-sm)' : 'var(--uk-section-sm) 0', background: toneOf(p.tone), ...sectionColours(p) }}>
      <Container>
        {own && !p.heading && site?.page.title ? <h1 className="uk-visually-hidden">{site.page.title}</h1> : null}
        {p.eyebrow || p.heading || (p.link_label && !own) ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 'var(--uk-space-3) var(--uk-space-6)', marginBottom: 'var(--uk-space-6)' }}>
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading level={own ? 1 : 2} size={own ? 'xl' : 'lg'}>{p.heading}</Heading> : null}
            </div>
            {p.link_label && !own ? (
              <a className="uk-link" href={p.link_href} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {p.link_label}
                <Icon name="arrow" size={16} />
              </a>
            ) : null}
          </div>
        ) : null}
        {!items.length ? (
          <p style={{ margin: 0, color: 'var(--uk-color-text-muted)' }}>{t('collection.no_categories')}</p>
        ) : row ? (
          <ul style={{ position: 'relative', display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'max(calc((100% - 5 * 20px) / 6), min(38%, 170px))', gap: 20, overflowX: 'auto', scrollSnapType: 'x mandatory', margin: 0, padding: '0 0 var(--uk-space-3)', listStyle: 'none' }}>
            {items.map((c) => <Tile key={c.id} c={c} level={level} shape={p.shape} row />)}
          </ul>
        ) : (
          <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(max(140px, calc((100% - 4 * 24px) / 5)), 1fr))', gap: 'var(--uk-space-6) 24px', margin: 0, padding: 0, listStyle: 'none' }}>
            {items.map((c) => <Tile key={c.id} c={c} level={level} shape={p.shape} row={false} />)}
          </ul>
        )}
      </Container>
    </section>
  );
}

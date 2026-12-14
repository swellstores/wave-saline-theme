import { Container, Heading, Image, RichText } from 'ui-kit';
import type { ImageData, PageData, SiteInfo, TextBlock, Translate } from 'ui-kit';

// An ingredient glossary from a content page the merchant writes in Swell: each heading in the page names an
// ingredient, the paragraphs (and a first photo) after it describe it. Shown as an A to Z index (letters without an
// entry are grayed out) and the entries by letter, each with its own anchor (a product's key ingredients link to it)
// and a link to the products that have it: the store's search, or a filter when the merchant names the attribute's
// filter. The index sticks right below a sticky header (ui-kit's --uk-header-sticky). Text before the first heading is
// the page's intro. A page without headings shows as plain text.
export const schema = {
  label: 'Ingredient glossary',
  fields: [
    { id: 'page', type: 'content_page', label: 'Page', default: 'current' },
    { id: 'letters', type: 'select', label: 'A to Z index', options: ['show', 'hide'], default: 'show' },
    { id: 'shop_link', type: 'select', label: 'Link to the products with each ingredient', options: ['show', 'hide'], default: 'show' },
    { id: 'filter_id', type: 'text', label: 'Key ingredients filter id', help: 'Leave empty to search instead.' },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; page?: PageData | null; letters?: string; shop_link?: string; filter_id?: string };
type Entry = { name: string; id: string; blocks: TextBlock[]; image: ImageData | null; letter: string; shop: string };

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');
function slug(s: string): string {
  const x = s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return /^[a-z]/.test(x) ? x : `i-${x || 'entry'}`;
}
const letterOf = (name: string) => {
  const c = name.normalize('NFKD').replace(/[̀-ͯ]/g, '').slice(0, 1).toUpperCase();
  return /^[A-Z]$/.test(c) ? c : '#';
};

export default function IngredientGlossary(p: Props) {
  const { t } = p;
  const page = p.page && typeof p.page === 'object' ? p.page : null;
  if (!page) return null;
  const filter = /^[A-Za-z0-9_-]{1,64}$/.test(p.filter_id ?? '') ? p.filter_id! : '';
  const intro: TextBlock[] = [];
  const entries: Entry[] = [];
  const ids = new Set<string>();
  let open: Entry | null = null;
  for (const b of Array.isArray(page.content) ? page.content : []) {
    if (!b || typeof b.text !== 'string') continue;
    if (b.kind === 'h') {
      const name = b.text.trim();
      // a lone letter is a divider, and a heading repeating the page's title is the title
      if (!name || /^[\p{L}#]$/u.test(name) || name.toLowerCase() === page.title.trim().toLowerCase()) {
        open = null;
        continue;
      }
      let id = slug(name);
      for (let n = 2; ids.has(id); n++) id = `${slug(name)}-${n}`;
      ids.add(id);
      const q = encodeURIComponent(name);
      open = { name, id, blocks: [], image: null, letter: letterOf(name), shop: filter ? `/products?filter_${filter}=${q}` : `/search?q=${q}` };
      entries.push(open);
    } else if (open) {
      if (b.kind === 'img' && b.image && !open.image) open.image = b.image;
      else open.blocks.push(b);
    } else intro.push(b);
  }
  const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name));
  const groups = ALPHABET.map((letter) => ({ letter, id: `letter-${letter === '#' ? 'other' : letter.toLowerCase()}`, items: sorted.filter((e) => e.letter === letter) })).filter((g) => g.items.length);
  const has = new Set(groups.map((g) => g.letter));

  return (
    <section style={{ padding: 'var(--uk-space-7) 0 var(--uk-section-md)' }}>
      <Container>
        <div style={{ maxWidth: 760, marginBottom: 'var(--uk-space-6)' }}>
          <Heading level={1} size="xl">{page.title}</Heading>
          {entries.length ? <p style={{ margin: '0 0 var(--uk-space-3)', fontSize: 12, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-accent)' }}>{t('ingredients.count', { count: entries.length })}</p> : null}
          {entries.length && intro.length ? <div style={{ fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)' }}><RichText value={intro} /></div> : null}
        </div>
        {!entries.length ? (
          <div style={{ maxWidth: 760 }}><RichText value={page.content} /></div>
        ) : (
          <>
            {p.letters !== 'hide' ? (
              <nav aria-label={t('ingredients.index') || undefined} style={{ position: 'sticky', top: 'var(--uk-header-sticky, 0px)', zIndex: 5, margin: '0 0 var(--uk-space-6)', padding: 'var(--uk-space-3) 0', borderTop: '1px solid var(--uk-color-line)', borderBottom: '1px solid var(--uk-color-line)', background: 'var(--uk-color-bg)' }}>
                <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 4, margin: 0, padding: 0, listStyle: 'none' }}>
                  {ALPHABET.filter((l) => l !== '#' || has.has('#')).map((l) => (
                    <li key={l}>
                      {has.has(l) ? (
                        <a href={`#letter-${l === '#' ? 'other' : l.toLowerCase()}`} style={{ display: 'grid', placeItems: 'center', minWidth: 34, height: 34, borderRadius: 999, fontSize: 14, fontWeight: 600, color: 'var(--uk-color-ink)', textDecoration: 'none', background: 'var(--uk-color-muted-bg)' }}>{l}</a>
                      ) : (
                        <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', minWidth: 34, height: 34, fontSize: 14, color: 'var(--uk-color-line-strong)' }}>{l}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            <div style={{ display: 'grid', gap: 'var(--uk-space-6)' }}>
              {groups.map((g) => (
                <div key={g.letter} id={g.id} style={{ display: 'grid', gridTemplateColumns: 'clamp(40px, 9vw, 140px) minmax(0, 1fr)', gap: 'var(--uk-space-4)', paddingTop: 'var(--uk-space-5)', borderTop: '1px solid var(--uk-color-line)', scrollMarginTop: 72 }}>
                  <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-lg)', lineHeight: 0.9, color: 'var(--uk-color-accent)' }}>{g.letter}</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: 'var(--uk-space-6) var(--uk-space-7)' }}>
                    {g.items.map((e) => (
                      <article key={e.id} id={e.id} style={{ display: 'grid', gridTemplateColumns: e.image ? 'minmax(0, 1fr) 88px' : 'minmax(0, 1fr)', gap: 'var(--uk-space-4)', alignItems: 'start', scrollMarginTop: 72 }}>
                        <div>
                          <h3 style={{ margin: '0 0 var(--uk-space-2)', fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.1, color: 'var(--uk-color-heading)' }}>{e.name}</h3>
                          <div style={{ fontSize: 'var(--uk-text-sm)', lineHeight: 1.65, color: 'var(--uk-color-text-muted)' }}><RichText value={e.blocks} /></div>
                          {p.shop_link !== 'hide' ? <a className="uk-link" href={e.shop} rel="nofollow">{t('ingredients.shop', { name: e.name })}</a> : null}
                        </div>
                        {e.image ? (
                          <div className="uk-media" style={{ aspectRatio: '3 / 4', borderRadius: '999px 999px var(--uk-radius-sm) var(--uk-radius-sm)' }}>
                            <Image image={e.image} alt="" sizes="96px" />
                          </div>
                        ) : null}
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Container>
    </section>
  );
}

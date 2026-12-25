import { Button, CardRating, Container, Eyebrow, Heading, Icon, Image, Price, sectionColours } from 'ui-kit';
import type { ImageData, ProductList, SiteInfo, Translate } from 'ui-kit';

// The home page's opening: the merchant's headline, text and two links beside a photo in an arch (or under the words,
// over a full-width photo), and a featured product card on the photo: the first product of a list (by default the
// store's best seller, as Swell sorts them), with its photo, name and price (beside it, a reviews app's stars, with the
// Star rating theme setting on, as on the shelves' cards). Without a photo, the theme's art fills the
// arch, so a new store looks finished; without products, no card.
export const schema = {
  label: 'Spotlight hero',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'Skincare' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Discover our best sellers' },
    { id: 'text', type: 'textarea', label: 'Text', default: 'Find the right products for your skin and your routine.' },
    { id: 'cta_label', type: 'text', label: 'Button label', default: 'Shop best sellers' },
    { id: 'cta_href', type: 'url', label: 'Button link', default: '/products?sort=best_selling' },
    { id: 'secondary_label', type: 'text', label: 'Second link label', default: 'Take the skin quiz' },
    { id: 'secondary_href', type: 'url', label: 'Second link', default: '#skin-quiz' },
    { id: 'image', type: 'image', label: 'Image' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['split', 'overlay'], default: 'split' },
    { id: 'shape', type: 'select', label: 'Image shape', options: ['arch', 'rounded'], default: 'arch' },
    { id: 'spotlight', type: 'product_list', label: 'Featured product', help: 'Uses the first product of this list.', max: 1, default: { from: 'all', sort: 'best_selling', limit: 1 } },
    { id: 'spotlight_label', type: 'text', label: 'Featured product label', default: 'Best seller' },
    { id: 'tone', type: 'select', label: 'Background', options: ['blush', 'page', 'sea', 'white'], default: 'blush' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; spotlight?: ProductList | null; image?: ImageData | null;
  eyebrow?: string; heading?: string; text?: string; cta_label?: string; cta_href?: string; secondary_label?: string; secondary_href?: string;
  layout?: string; shape?: string; spotlight_label?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

// The photo fills the overlay layout's band; the spotlight card's stars (ui-kit CardRating) on the price's line, beside it
export const styles = `
& .sh-photo .uk-image { height: 100%; }
& .uk-card-rating { display: inline-flex; gap: 4px; margin: 0; margin-inline-start: 8px; vertical-align: middle; font-size: 12px; line-height: inherit; color: inherit; }
& .uk-card-rating .uk-stars svg { width: 12px; height: 12px; }
`;

const toneOf = (tone?: string) => (tone === 'page' ? undefined : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : 'var(--uk-color-muted-bg)');

export default function SpotlightHero(p: Props) {
  const { t, site } = p;
  const image = p.image && typeof p.image === 'object' && p.image.url ? p.image : null;
  const featured = p.spotlight && Array.isArray(p.spotlight.items) ? p.spotlight.items.find((x) => x && typeof x.id === 'string') ?? null : null;
  const arch = p.shape !== 'rounded';
  const heading = p.heading || site?.store?.name || '';
  const stars = site?.theme_settings?.card_rating !== false;
  const card = featured ? (
    <a href={featured.url} style={{ position: 'absolute', left: 'clamp(10px, 3%, 20px)', right: 'clamp(10px, 3%, 20px)', bottom: 'clamp(10px, 3%, 20px)', zIndex: 1, display: 'grid', gridTemplateColumns: '56px minmax(0, 1fr) auto', gap: 14, alignItems: 'center', maxWidth: 360, padding: 10, borderRadius: 'var(--uk-radius-md)', background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', textDecoration: 'none', boxShadow: '0 18px 40px color-mix(in srgb, var(--uk-color-ink) 16%, transparent)' }}>
      <span className="uk-media" style={{ width: 56, aspectRatio: '1 / 1', borderRadius: 'var(--uk-radius-sm)' }}>
        {featured.image ? <Image image={featured.image} alt="" sizes="64px" /> : <Icon name="droplet" size={22} />}
      </span>
      <span style={{ display: 'grid', gap: 2, minWidth: 0 }}>
        {p.spotlight_label ? <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-accent)' }}>{p.spotlight_label}</span> : null}
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600, fontSize: 'var(--uk-text-sm)' }}>{featured.name}</span>
        <span style={{ fontSize: 13, color: 'var(--uk-color-text-muted)' }}>
          <Price price={featured.price} compare={featured.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
          {stars ? <CardRating rating={featured.rating} label={(average, count) => t('product.rated', { average, count })} /> : null}
        </span>
      </span>
      <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 999, background: 'var(--uk-color-accent)', color: 'var(--uk-color-on-accent)' }}>
        <Icon name="arrow" size={16} />
        <span className="uk-visually-hidden">{t('shelf.shop')}</span>
      </span>
    </a>
  ) : null;

  if (p.layout === 'overlay' && image) {
    return (
      <section style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', alignItems: 'end', overflowWrap: 'anywhere', minHeight: 'clamp(520px, 82vh, 860px)', padding: 'var(--uk-space-8) 0', overflow: 'hidden', background: 'var(--uk-color-tile)', ...sectionColours(p) }}>
        <div className="sh-photo" style={{ position: 'absolute', inset: 0 }}>
          <Image image={image} sizes="100vw" priority />
        </div>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 30%, rgba(0, 0, 0, 0.5) 100%)' }} />
        <div style={{ position: 'relative', width: '100%' }}>
          <Container>
            <div style={{ maxWidth: 640, color: '#ffffff' }}>
              {p.eyebrow ? <p style={{ margin: '0 0 var(--uk-space-3)', fontSize: 12.5, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase' }}>{p.eyebrow}</p> : null}
              {heading ? <h1 className="uk-heading uk-heading--display" style={{ color: '#ffffff' }}>{heading}</h1> : null}
              {p.text ? <p style={{ margin: 'var(--uk-space-4) 0 0', maxWidth: '34em', fontSize: 'var(--uk-text-lg)', lineHeight: 1.55 }}>{p.text}</p> : null}
              {p.cta_label || p.secondary_label ? (
                <div className="uk-cluster" style={{ marginTop: 'var(--uk-space-6)', gap: 'var(--uk-space-4)' }}>
                  {p.cta_label ? <Button href={p.cta_href} variant="inverse">{p.cta_label}</Button> : null}
                  {p.secondary_label ? <a href={p.secondary_href} style={{ color: '#ffffff', fontWeight: 600, textUnderlineOffset: 6 }}>{p.secondary_label}</a> : null}
                </div>
              ) : null}
            </div>
          </Container>
        </div>
      </section>
    );
  }

  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'clamp(32px, 6vw, 88px) 0 clamp(40px, 7vw, 104px)', background: toneOf(p.tone), overflow: 'hidden', ...sectionColours(p) }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 0.95fr)', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'center' }}>
          <div>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {heading ? <Heading level={1} size="display">{heading}</Heading> : null}
            {p.text ? <p style={{ margin: 'var(--uk-space-4) 0 0', maxWidth: '32em', fontSize: 'var(--uk-text-lg)', lineHeight: 1.55, color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
            {p.cta_label || p.secondary_label ? (
              <div className="uk-cluster" style={{ marginTop: 'var(--uk-space-6)', gap: 'var(--uk-space-3) var(--uk-space-5)' }}>
                {p.cta_label ? <Button href={p.cta_href}>{p.cta_label}</Button> : null}
                {p.secondary_label ? <a className="uk-link" href={p.secondary_href}>{p.secondary_label}</a> : null}
              </div>
            ) : null}
          </div>
          <div style={{ position: 'relative', width: '100%', maxWidth: 520, justifySelf: 'center', paddingBlock: '14px 0', paddingInline: '14px 0' }}>
            <span aria-hidden="true" style={{ position: 'absolute', insetBlock: '0 14px', insetInline: '0 14px', border: '1px solid var(--uk-color-line-strong)', borderRadius: arch ? '999px 999px var(--uk-radius-image, 18px) var(--uk-radius-image, 18px)' : 'var(--uk-radius-lg)' }} />
            <div className="uk-media" style={{ position: 'relative', aspectRatio: '4 / 5', borderRadius: arch ? '999px 999px var(--uk-radius-image, 18px) var(--uk-radius-image, 18px)' : 'var(--uk-radius-lg)' }}>
              {image ? <Image image={image} sizes="(max-width: 900px) 92vw, 520px" priority /> : <Icon name="sparkle" size={48} />}
              {card}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

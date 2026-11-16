import type { ReactElement } from 'react';
import { Breadcrumbs, Container, Heading, Icon, Image, ProductForm, RichText, SellList, countryNames } from 'ui-kit';
import type { ProductData, ProductList, SiteInfo, TextBlock, Translate } from 'ui-kit';

// A beauty product page's top: the gallery (the chosen shade's photo large, then every photo; photos captioned "before"
// or "after" stay out of it for the before-and-after section) beside the details: the trail, the name, an attribute under
// it (a benefit) with the size (the theme settings name both, as for the cards), a reviews app's stars (a link to the
// reviews), the skin types it suits as links to the products filtered by them, the add-to-cart form (shades and sizes,
// subscribe and save, quantity), the store's own facts (its refund policy, where it ships), the up-sells, and folding
// panels: the description's opening, one panel per heading in the description (How to use, Ingredients...), the
// attributes the merchant names, then the merchant's notes for every product. Everything about the product comes from
// Swell; fixed words come from Store text.
export const schema = {
  label: 'Product showcase',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'skin_attribute', type: 'text', label: 'Skin type attribute (shown as links)', default: 'Skin type' },
    { id: 'panel_attributes', type: 'text', label: 'Attributes shown as folding panels (comma-separated)', default: 'How to use, Ingredients' },
    { id: 'hide_photos', type: 'text', label: 'Photo captions left out of the gallery (comma-separated)', default: 'before, after' },
    { id: 'show_quantity', type: 'select', label: 'Quantity box', options: ['show', 'hide'], default: 'show' },
    { id: 'purchase_default', type: 'select', label: 'Purchase option chosen first', options: ['one_time', 'subscribe'], default: 'one_time' },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the product\'s up-sells)', max: 4, default: { from: 'up_sells', limit: 3 } },
    { id: 'facts', type: 'select', label: 'Store facts (refund policy, where it ships)', options: ['show', 'hide'], default: 'show' },
    { id: 'open_first', type: 'select', label: 'First panel open', options: ['yes', 'no'], default: 'yes' },
    {
      id: 'details', type: 'list', label: 'Panels on every product (put product facts in its description)', max: 4,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
  ],
  blocks: { types: ['text'], max: 4 },
} as const;

// The gallery's thumbnails outline on hover, the folding panels' titles take the accent on hover (theme section styles).
export const styles = `
& a[data-site-photo]:hover { box-shadow: inset 0 0 0 2px var(--uk-color-line-strong); }
& .uk-disclosure > summary:hover { color: var(--uk-color-accent); }
`;

type Props = {
  blocks?: ReactElement[]; // core text blocks, under the buy box
  t: Translate; site?: SiteInfo; product?: ProductData | null; pairs?: ProductList | null;
  skin_attribute?: string; panel_attributes?: string; hide_photos?: string;
  show_quantity?: string; purchase_default?: string; facts?: string; open_first?: string; details?: { title?: string; body?: string }[];
};
type Panel = { title: string; blocks: TextBlock[]; text: string };

const words = (s: string | undefined): string[] => (s ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
const attrOf = (p: ProductData, names: string[]) => (p.attributes ?? []).find((a) => names.includes(a.name.trim().toLowerCase()) || names.includes(a.id.toLowerCase()));

function Stars({ value }: { value: number }) {
  const share = Math.max(0, Math.min(100, Math.round((value / 5) * 1000) / 10));
  return (
    <span aria-hidden="true" style={{ position: 'relative', display: 'inline-flex', flex: 'none', color: 'var(--uk-color-line-strong)' }}>
      <span style={{ display: 'inline-flex', gap: 2 }}>{[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={16} />)}</span>
      <span style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: `${share}%`, overflow: 'hidden', display: 'inline-flex', gap: 2, color: 'var(--uk-color-highlight)' }}>
        {[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={16} />)}
      </span>
    </span>
  );
}

export default function ProductShowcase(p: Props) {
  const { t, site } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return <>{p.blocks}</>; // no product: the merchant's text blocks alone
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const hidden = words(p.hide_photos);
  const photos = (item.images ?? []).filter((im) => im && im.url && !hidden.some((w) => (im.alt ?? '').trim().toLowerCase().startsWith(w)));
  const main = item.selected?.image ?? photos[0] ?? item.image;
  // the attributes under the name: the theme's settings (their defaults without theme settings in the site data)
  const ts = site?.theme_settings ?? {};
  const benefit = words(typeof ts.benefit_attribute === 'string' ? ts.benefit_attribute : 'Benefit');
  const size = words(typeof ts.size_attribute === 'string' ? ts.size_attribute : 'Size');
  const line = [attrOf(item, benefit)?.values.slice(0, 2).join(', '), attrOf(item, size)?.values[0]].filter(Boolean).join(' · ');
  const skin = attrOf(item, words(p.skin_attribute));
  const rating = item.rating && item.rating.count > 0 ? item.rating : null;
  const average = rating ? String(Math.round(rating.average * 10) / 10) : '';

  // the description: its opening, then one panel per heading; then the named attributes the description doesn't cover
  const intro: TextBlock[] = [];
  const panels: Panel[] = [];
  let open: Panel | null = null;
  for (const b of item.description ?? []) {
    if (!b || typeof b.text !== 'string') continue;
    if (b.kind === 'h' && b.text.trim()) {
      open = { title: b.text.trim(), blocks: [], text: '' };
      panels.push(open);
    } else if (open) open.blocks.push(b);
    else intro.push(b);
  }
  const titles = new Set(panels.map((x) => x.title.toLowerCase()));
  for (const name of words(p.panel_attributes)) {
    const a = attrOf(item, [name]);
    if (a && !titles.has(a.name.trim().toLowerCase())) {
      titles.add(a.name.trim().toLowerCase());
      panels.push({ title: a.name, blocks: [], text: a.values.join(', ') });
    }
  }
  for (const d of p.details ?? []) if (d && d.title && d.body) panels.push({ title: d.title, blocks: [], text: d.body });
  const folds = [...(intro.some((b) => b.text) ? [{ title: t('details.overview'), blocks: intro, text: '' }] : []), ...panels.filter((x) => x.blocks.length || x.text)];

  const refund = p.facts !== 'hide' ? (site?.store?.policies ?? []).find((x) => x.id === 'refund') : undefined;
  const countries = p.facts !== 'hide' ? site?.store?.countries ?? [] : [];
  const ships = countries.length > 1 ? t('details.ships_to', { count: countries.length }) : countries.length === 1 ? t('details.ships_within', { country: countryNames(site?.locale)(countries[0]) }) : '';
  const labels = {
    add: t('product.add_to_cart'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: p.show_quantity === 'hide' ? '' : t('common.quantity'), purchase: t('product.purchase_options'), one_time: t('product.one_time'),
    subscribe: t('product.subscribe'), trial: t('product.trial'), save: (percent: number) => t('product.save', { percent }),
    delivered: (every: string) => t('product.delivered', { every }), billed: (every: string) => t('product.billed', { every }),
    payments: (count: number) => t('product.payments', { count }), trial_then: (days: string, price: string) => t('product.trial_then', { days, price }),
    promise: t('product.promise'),
  };

  return (
    <section style={{ padding: 'var(--uk-space-5) 0 var(--uk-space-8)' }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 0.9fr)', gap: 'clamp(28px, 5vw, 80px)', alignItems: 'start' }}>
          {/* both columns stick (below a sticky header: ui-kit's --uk-header-sticky), so the shorter one (usually the
              gallery) stays in view while the other scrolls */}
          <div style={{ position: 'sticky', top: 'calc(var(--uk-header-sticky, 0px) + 24px)' }}>
            <div className="uk-media" style={{ aspectRatio: '4 / 5', borderRadius: 'var(--uk-radius-image, var(--uk-radius-lg))' }}>
              {main ? <Image image={main} sizes="(max-width: 900px) calc(100vw - 40px), 640px" priority variantImage /> : <Icon name="droplet" size={64} />}
            </div>
            {photos.length > 1 ? (
              <ul aria-label={t('details.photos') || undefined} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '12px 0 0', padding: 0, listStyle: 'none' }}>
                {photos.map((ph, i) => (
                  <li key={ph.url} style={{ width: 'clamp(56px, 14%, 84px)' }}>
                    <a href={ph.url} data-site-photo="" aria-current={ph.url === main?.url ? 'true' : undefined} className="uk-media" style={{ aspectRatio: '4 / 5', borderRadius: 'var(--uk-radius-sm)', boxShadow: ph.url === main?.url ? 'inset 0 0 0 2px var(--uk-color-ink)' : undefined }}>
                      <Image image={ph} alt={ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 })} sizes="96px" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div style={{ position: 'sticky', top: 'calc(var(--uk-header-sticky, 0px) + 24px)', display: 'grid', gap: 'var(--uk-space-5)' }}>
            <div>
              <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, item.category, { name: item.name, url: item.url }]} label={t('navigation.breadcrumb')} />
              <div style={{ marginTop: 'var(--uk-space-3)' }}><Heading level={own ? 1 : 2} size="lg">{item.name}</Heading></div>
              {line ? <p style={{ margin: '-6px 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{line}</p> : null}
              {rating ? (
                <a href="#reviews" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 'var(--uk-space-3)', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-ink)', textDecoration: 'none' }}>
                  <Stars value={rating.average} />
                  <span aria-hidden="true" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{`${average} ${t('shelf.reviews_short', { count: rating.count })}`}</span>
                  <span className="uk-visually-hidden">{t('product.rating', { average, count: String(rating.count) })}</span>
                </a>
              ) : null}
            </div>

            {skin && skin.values.length ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <span style={{ marginRight: 4, fontSize: 11.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{t('ingredients.suits')}</span>
                {skin.values.map((v) => (
                  <a
                    key={v} href={`/products?filter_${encodeURIComponent(skin.id)}=${encodeURIComponent(v)}`}
                    style={{ display: 'inline-flex', alignItems: 'center', minHeight: 32, padding: '0 12px', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-accent-soft)', color: 'var(--uk-color-accent)', fontSize: 13.5, fontWeight: 600, textDecoration: 'none' }}
                  >
                    {v}
                  </a>
                ))}
              </div>
            ) : null}

            <ProductForm product={item} labels={labels} primary={own} locale={site?.locale} purchaseDefault={p.purchase_default === 'subscribe' ? 'subscription' : 'standard'} />
            {p.blocks}

            {refund || ships ? (
              <ul style={{ display: 'grid', gap: 10, margin: 0, padding: 'var(--uk-space-4) 0 0', borderTop: '1px solid var(--uk-color-line)', listStyle: 'none', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
                {ships ? (
                  <li style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ display: 'inline-grid', color: 'var(--uk-color-accent)' }}><Icon name="truck" size={18} /></span>
                    {ships}
                  </li>
                ) : null}
                {refund ? (
                  <li style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ display: 'inline-grid', color: 'var(--uk-color-accent)' }}><Icon name="return" size={18} /></span>
                    <a href={refund.url} style={{ color: 'inherit', textUnderlineOffset: 3 }}>{refund.title}</a>
                  </li>
                ) : null}
              </ul>
            ) : null}

            {p.pairs?.items?.length ? (
              <div>
                {t('product.pairs_with') ? <h2 style={{ margin: '0 0 var(--uk-space-3)', fontFamily: 'var(--uk-font-body)', fontSize: 11.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{t('product.pairs_with')}</h2> : null}
                <SellList list={p.pairs} labels={{ add: t('product.quick_add'), choose: t('product.choose'), was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out') }} />
              </div>
            ) : null}

            {folds.length ? (
              <div style={{ borderTop: '1px solid var(--uk-color-line)' }}>
                {folds.map((f, i) => (
                  <details key={`${f.title}-${i}`} className="uk-disclosure" open={i === 0 && p.open_first !== 'no'}>
                    <summary>
                      {f.title}
                      <Icon name="chevron" size={18} />
                    </summary>
                    <div style={{ fontSize: 'var(--uk-text-sm)', lineHeight: 1.7 }}>
                      {f.blocks.length ? <RichText value={f.blocks} /> : <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{f.text}</p>}
                    </div>
                  </details>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

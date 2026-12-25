import type { ReactElement } from 'react';
import { Container, Icon, Image, pricesHiddenFor, ProductInfo } from 'ui-kit';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';

// A beauty product page's top: the gallery (the chosen shade's photo large, then every photo; photos captioned "before"
// or "after" stay out of it for the before-and-after section) beside the details, a column of blocks the merchant
// orders, hides and adds to (2026-11-25; ui-kit ProductInfo: one product form for the price, options, purchase options,
// quantity and button wherever they sit). By default as before: the trail, the name, an attribute under it (a benefit)
// with the size (the theme settings name both, as for the cards), a reviews app's stars (a link to the reviews), the
// skin types it suits as links to the products filtered by them, the price, shades and sizes, subscribe and save, the
// quantity, the button, the store's own facts (its refund policy, where it ships), the up-sells, and folding panels:
// the description's opening, one panel per heading in the description (How to use, Ingredients...), the attributes the
// merchant names, then the merchant's notes for every product. The core blocks take the theme's type here (styles
// below). The retired fields are what blocks hold now; a template from before blocks is read with the default blocks.
// Everything about the product comes from Swell; fixed words come from Store text.
export const schema = {
  label: 'Product showcase',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'hide_photos', type: 'text', label: 'Photo captions left out of the gallery', help: 'Separate captions with commas.', default: 'before, after' },
    { id: 'skin_attribute', type: 'text', label: 'Skin type attribute (shown as links)', retired: true },
    { id: 'panel_attributes', type: 'text', label: 'Attributes shown as folding panels (comma-separated)', retired: true },
    { id: 'show_quantity', type: 'select', label: 'Quantity box', options: ['show', 'hide'], retired: true },
    { id: 'purchase_default', type: 'select', label: 'Purchase option chosen first', options: ['one_time', 'subscribe'], retired: true },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the product\'s up-sells)', max: 4, retired: true },
    { id: 'facts', type: 'select', label: 'Store facts (refund policy, where it ships)', options: ['show', 'hide'], retired: true },
    { id: 'open_first', type: 'select', label: 'First panel open', options: ['yes', 'no'], retired: true },
    {
      id: 'details', type: 'list', label: 'Panels on every product (put product facts in its description)', max: 4, retired: true,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
    },
  ],
  blocks: {
    types: [
      'product_breadcrumbs', 'product_title', 'product_benefit', 'review_stars', 'skin_types', 'product_price', 'variant_picker', 'purchase_choice', 'product_quantity',
      'add_to_cart', 'product_stock', 'store_facts', 'pairs_with', 'product_panels', 'product_description', 'bundle_items', 'collapsible_row', 'text', 'promises', 'app_block',
    ],
    max: 30,
    default: [
      { type: 'product_breadcrumbs' }, { type: 'product_title' }, { type: 'product_benefit' }, { type: 'review_stars' }, { type: 'skin_types', props: { attribute: 'Skin type' } },
      { type: 'product_price' }, { type: 'variant_picker' }, { type: 'purchase_choice', props: { first: 'one_time' } }, { type: 'product_quantity' }, { type: 'add_to_cart' },
      { type: 'store_facts' }, { type: 'pairs_with', props: { products: { from: 'up_sells', limit: 3 } } },
      { type: 'product_panels', props: { attributes: 'How to use, Ingredients', open_first: 'yes', details: [] } },
    ],
    required: ['add_to_cart'],
    migrate: [
      { block: 'skin_types', props: { attribute: 'skin_attribute' } },
      { block: 'product_quantity', when: { show_quantity: 'hide' }, hide: true },
      { block: 'purchase_choice', props: { first: 'purchase_default' } },
      { block: 'store_facts', when: { facts: 'hide' }, hide: true },
      { block: 'pairs_with', props: { products: 'pairs' } },
      { block: 'product_panels', props: { attributes: 'panel_attributes', open_first: 'open_first', details: 'details' } },
    ],
  },
} as const;

// The gallery's thumbnails outline on hover, the folding panels' titles take the accent on hover (theme section styles).
// The benefit line and the stars join the heading (ProductInfo heading): the benefit right under the name, the stars a
// little lower, as before blocks. The stars: filled ones in the highlight color, the rest (and a half star's other half)
// solid in the strong line color.
// Both columns stay in view (below a sticky header: ui-kit's --uk-header-sticky) only side by side: in one column (up to
// 900 px, ui-kit's .uk-split) they scroll with the page, never over each other (2026-12-24: on a phone the name and price
// slid over the photo).
export const styles = `
@media (min-width: 901px) { & .ps-photos, & .uk-split > .uk-product-info { position: sticky; top: calc(var(--uk-header-sticky, 0px) + 24px); } }
& a[data-site-photo]:hover::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 2px var(--uk-color-line-strong); }
& a[data-site-photo][aria-current="true"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 2px var(--uk-color-ink), inset 0 0 0 4px var(--uk-color-bg); }
& .uk-disclosure > summary:hover { color: var(--uk-color-accent); }
& [data-block-type="product_title"] .uk-heading { font-size: var(--uk-heading-lg); margin-bottom: 0; }
& .uk-product-head > [data-block-type="review_stars"]:not(:empty):not(:first-child) { display: grid; margin-top: var(--uk-space-3); }
& [data-block-type="review_stars"] .uk-stars { gap: 2px; color: var(--uk-color-highlight); }
& [data-block-type="review_stars"] .uk-stars > svg { stroke: none; }
& [data-block-type="review_stars"] .uk-stars > svg[fill="none"], & [data-block-type="review_stars"] .uk-star-half > g { fill: var(--uk-color-line-strong); }
& .uk-pairs-heading { font-family: var(--uk-font-body); font-size: 11.5px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--uk-color-text-muted); }
`;

type Props = { blocks?: ReactElement[]; t: Translate; site?: SiteInfo; product?: ProductData | null; hide_photos?: string };

const words = (s: string | undefined): string[] => (s ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);

export default function ProductShowcase(p: Props) {
  const { t, site } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  // no product: the merchant's own blocks alone, in the page's column
  if (!item) return <section className="uk-if-blocks uk-section uk-section--sm"><Container><div className="uk-product-info">{p.blocks}</div></Container></section>;
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const hidden = words(p.hide_photos);
  const photos = (item.images ?? []).filter((im) => im && im.url && !hidden.some((w) => (im.alt ?? '').trim().toLowerCase().startsWith(w)));
  const main = item.selected?.image ?? photos[0] ?? item.image;
  const pricesHidden = pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page });

  return (
    <section style={{ padding: 'var(--uk-space-5) 0 var(--uk-space-8)' }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 0.9fr)', gap: 'clamp(28px, 5vw, 80px)', alignItems: 'start' }}>
          {/* side by side, both columns stick (styles above), so the shorter one (usually the gallery) stays in view while
              the other scrolls */}
          <div className="ps-photos">
            <div className="uk-media" style={{ aspectRatio: '4 / 5', borderRadius: 'var(--uk-radius-image, var(--uk-radius-lg))' }}>
              {main ? <Image image={main} sizes="(max-width: 900px) calc(100vw - 40px), 640px" priority variantImage /> : <Icon name="droplet" size={64} />}
            </div>
            {photos.length > 1 ? (
              <ul aria-label={t('details.photos') || undefined} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '12px 0 0', padding: 0, listStyle: 'none' }}>
                {photos.map((ph, i) => (
                  <li key={ph.url} style={{ width: 'clamp(56px, 14%, 84px)' }}>
                    <a href={ph.url} data-site-photo="" aria-current={ph.url === main?.url ? 'true' : undefined} className="uk-media" style={{ aspectRatio: '4 / 5', borderRadius: 'var(--uk-radius-sm)' }}>
                      <Image image={ph} alt={ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 })} sizes="96px" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <ProductInfo
            product={item} primary={own} locale={site?.locale} pricesHidden={pricesHidden} blocks={p.blocks} heading={['product_benefit', 'review_stars']}
          />
        </div>
      </Container>
    </section>
  );
}

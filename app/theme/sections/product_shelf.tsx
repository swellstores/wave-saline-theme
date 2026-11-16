import { useId } from 'react';
import { Container, Eyebrow, FilterForm, Heading, Icon, Image, Pagination, Price, QuickAdd, SearchBox, SortSelect, SwatchDot, safeUrl, sectionColours } from 'ui-kit';
import type { ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';

// Products as a grid or one swiping row, with beauty cards: the photo (the second one on hover), badges for a sale, a sold
// out product and the product tags the merchant names (bestseller, new...), the name, an attribute under it (a benefit)
// with the size, a reviews app's stars, the price, how many shades it comes in, a subscribe-and-save line from Swell's own
// plan prices, and a quick add (a link to the product when it has choices). On a collection or search page's own list it
// is the page's product list: quick filter rows for the filters the merchant names (skin type, concern), the chosen
// filters, every filter in a folding panel, sort, count and pages. "Subscription" keeps only products sold by
// subscription (a refills band); a row with nothing to show renders nothing. What the cards show (the second photo,
// quick add, stars, the subscribe line, the badge tags, the shade options and the attributes under the name) and the
// quick filter rows are the theme's settings, so every shelf shows its cards alike.
export const schema = {
  label: 'Product shelf',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Best sellers' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'link_label', type: 'text', label: 'Link label', default: 'Shop all' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/products' },
    { id: 'products', type: 'product_list', label: 'Products', max: 48, filters: true, default: { from: 'all', sort: 'best_selling', limit: 8 } },
    { id: 'layout', type: 'select', label: 'Layout (row: one line that swipes)', options: ['grid', 'row'], default: 'grid' },
    { id: 'columns', type: 'select', label: 'Columns on wide screens', options: ['4', '3', '2'], default: '4' },
    { id: 'only', type: 'select', label: 'Show (subscription: only products sold by subscription)', options: ['all', 'subscription'], default: 'all' },
    { id: 'show_filters', type: 'select', label: 'All filters (collection pages)', options: ['show', 'hide'], default: 'show' },
    { id: 'show_sort', type: 'select', label: 'Sort', options: ['show', 'hide'], default: 'show' },
    { id: 'show_count', type: 'select', label: 'Product count', options: ['show', 'hide'], default: 'show' },
    { id: 'search_box', type: 'select', label: 'Search box (search page)', options: ['hide', 'show'], default: 'hide' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'blush', 'sea', 'white'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// Hover and focus states (theme section styles): on a fine pointer the card's quick add shows on hover or focus (always
// shown on touch), the name underlines; chips and the filter button darken on hover; Swell's shade swatches as small dots.
export const styles = `
& .shelf-swatches .uk-swatch { width: 12px; height: 12px; margin: 0; vertical-align: 0; }
& .shelf-chip:hover { border-color: var(--uk-color-ink); }
& .shelf-filter > summary:hover { background: var(--uk-color-muted-bg); }
@media (hover: hover) and (pointer: fine) {
  & .shelf-card:hover .shelf-name, & .shelf-card:focus-within .shelf-name { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  & .shelf-card .shelf-add { opacity: 0; transform: translateY(6px); }
  & .shelf-card:hover .shelf-add, & .shelf-card:focus-within .shelf-add { opacity: 1; transform: none; }
}
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  & .shelf-card .shelf-add { transition: opacity .25s ease, transform .25s ease; }
}
`;

type Props = {
  t: Translate; site?: SiteInfo; products?: ProductList | null;
  eyebrow?: string; heading?: string; intro?: string; link_label?: string; link_href?: string;
  layout?: string; columns?: string; only?: string; show_filters?: string; show_sort?: string; show_count?: string; search_box?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};
type CardOptions = { badges: string[]; subtitle: string[]; size: string[]; shades: string[]; rating: boolean; quick: boolean; hint: boolean; swap: boolean; plans: boolean };

const toneOf = (tone?: string) => (tone === 'blush' ? 'var(--uk-color-muted-bg)' : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : undefined);
const words = (s: string | undefined): string[] => (s ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
const attrOf = (p: ProductData, names: string[]) => (p.attributes ?? []).find((a) => names.includes(a.name.trim().toLowerCase()) || names.includes(a.id.toLowerCase()));
const capital = (s: string) => s.replace(/(^|\s)(\p{L})/gu, (_m: string, sp: string, c: string) => sp + c.toUpperCase());
// A list link that brings the shopper back to this list (its own anchor), without any fragment it had.
const back = (href: string, anchor: string) => `${href.replace(/#.*$/, '')}#${anchor}`;

// Five stars, the average's share of them filled (a reviews app's rating); the words come beside it.
function Stars({ value, size }: { value: number; size: number }) {
  const share = Math.max(0, Math.min(100, Math.round((value / 5) * 1000) / 10));
  return (
    <span aria-hidden="true" style={{ position: 'relative', display: 'inline-flex', flex: 'none', color: 'var(--uk-color-line-strong)' }}>
      <span style={{ display: 'inline-flex', gap: 1 }}>{[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={size} />)}</span>
      <span style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: `${share}%`, overflow: 'hidden', display: 'inline-flex', gap: 1, color: 'var(--uk-color-highlight)' }}>
        {[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={size} />)}
      </span>
    </span>
  );
}

function Badge({ tone, text }: { tone: 'plain' | 'sale' | 'tag'; text: string }) {
  return (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', minHeight: 24, padding: '0 10px', borderRadius: 'var(--uk-radius-pill)', fontSize: 11, fontWeight: 700,
        letterSpacing: '.08em', textTransform: 'uppercase', lineHeight: 1,
        background: tone === 'tag' ? 'var(--uk-color-accent-soft)' : 'var(--uk-color-surface)',
        color: tone === 'sale' ? 'var(--uk-color-sale)' : tone === 'tag' ? 'var(--uk-color-accent)' : 'var(--uk-color-ink)',
      }}
    >
      {text}
    </span>
  );
}

// The card's name: an h3 under the section's heading, else an h2.
function CardName({ level, name }: { level: 2 | 3; name: string }) {
  return level === 3
    ? <h3 className="shelf-name" style={{ margin: 0, fontFamily: 'var(--uk-font-body)', fontSize: 'var(--uk-text-md)', fontWeight: 600, lineHeight: 1.35, letterSpacing: 0, color: 'var(--uk-color-ink)' }}>{name}</h3>
    : <h2 className="shelf-name" style={{ margin: 0, fontFamily: 'var(--uk-font-body)', fontSize: 'var(--uk-text-md)', fontWeight: 600, lineHeight: 1.35, letterSpacing: 0, color: 'var(--uk-color-ink)' }}>{name}</h2>;
}

// A quick filter value: a link that adds it to the list (or, chosen, takes it off), with how many products have it.
type ChipItem = { value: string; label: string; count: number; picked: boolean; href: string };
function Chip({ item, more }: { item: ChipItem; more: string }) {
  const on = item.picked;
  return (
    <a
      className="shelf-chip" href={item.href} rel="nofollow" aria-current={on ? 'true' : undefined}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7, minHeight: 38, padding: '0 15px', borderRadius: 'var(--uk-radius-pill)', fontSize: 14, lineHeight: 1,
        flex: 'none', scrollSnapAlign: 'start', textDecoration: 'none', whiteSpace: 'nowrap', border: `var(--uk-border-width, 1px) solid ${on ? 'var(--uk-color-accent)' : 'var(--uk-color-line-strong)'}`,
        background: on ? 'var(--uk-color-accent)' : 'var(--uk-color-surface)', color: on ? 'var(--uk-color-on-accent)' : 'var(--uk-color-ink)',
      }}
    >
      {on ? <Icon name="check" size={14} /> : null}
      {item.label}
      <span style={{ fontSize: 12, opacity: 0.78 }}>{String(item.count)}{more ? <span className="uk-visually-hidden">{` ${more}`}</span> : null}</span>
    </a>
  );
}

function Card({ p, t, o, level, sizes, priority }: { p: ProductData; t: Translate; o: CardOptions; level: 2 | 3; sizes: string; priority: boolean }) {
  const sold = !!p.price && !p.available;
  const second = o.swap && p.image ? (p.images ?? []).find((i) => i && i.url && i.url !== p.image!.url) : undefined;
  const off = !sold && p.price && p.compare_at && p.compare_at.amount > p.price.amount ? Math.round((1 - p.price.amount / p.compare_at.amount) * 100) : 0;
  const tags = (p.tags ?? []).filter((tag) => o.badges.includes(tag.trim().toLowerCase())).slice(0, 2);
  const shade = (p.options ?? []).find((op) => op.variant && o.shades.includes(op.name.trim().toLowerCase()));
  const shades = shade ? shade.values.length : 0;
  // the shades' own swatches (Swell's option value colors or images), at most five; none: the count alone
  const dots = shade ? (shade.choices ?? []).filter((c) => c.swatch && (c.swatch.color || c.swatch.image)).slice(0, 5) : [];
  const line = [attrOf(p, o.subtitle)?.values.slice(0, 2).join(', '), attrOf(p, o.size)?.values[0]].filter(Boolean).join(' · ');
  const plans = p.purchase?.subscription?.plans ?? [];
  const save = plans.reduce((m, pl) => Math.max(m, typeof pl.savings === 'number' ? pl.savings : 0), 0);
  const hint = !o.hint || !plans.length || sold ? '' : save ? t('shelf.subscribe_save', { percent: save }) : t('shelf.subscribe');
  const rating = o.rating && p.rating && p.rating.count > 0 ? p.rating : null;
  const average = rating ? String(Math.round(rating.average * 10) / 10) : '';
  return (
    <li className="shelf-card" style={{ display: 'flex', flexDirection: 'column', minWidth: 0, scrollSnapAlign: 'start' }}>
      <a href={p.url} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', color: 'inherit', textDecoration: 'none' }}>
        <div className="uk-media" style={{ aspectRatio: '4 / 5' }}>
          {p.image ? <Image image={p.image} alt="" sizes={sizes} priority={priority} /> : <Icon name="droplet" size={44} />}
          {second ? <span className="uk-card-alt"><Image image={second} alt="" sizes={sizes} /></span> : null}
          {sold || off || tags.length ? (
            <span className="uk-card-badges">
              {sold ? <Badge tone="plain" text={t('product.sold_out')} /> : null}
              {off ? <Badge tone="sale" text={t('shelf.sale_percent', { percent: off })} /> : null}
              {tags.map((tag) => <Badge key={tag} tone="tag" text={capital(tag)} />)}
            </span>
          ) : null}
        </div>
        <div style={{ display: 'grid', gap: 5, paddingTop: 14 }}>
          <CardName level={level} name={p.name} />
          {line ? <p style={{ margin: 0, fontSize: 13, lineHeight: 1.4, color: 'var(--uk-color-text-muted)' }}>{line}</p> : null}
          {rating ? (
            <p style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontSize: 12.5, color: 'var(--uk-color-text-muted)' }}>
              <Stars value={rating.average} size={13} />
              <span aria-hidden="true">{`${average} ${t('shelf.reviews_short', { count: rating.count })}`}</span>
              <span className="uk-visually-hidden">{t('product.rating', { average, count: String(rating.count) })}</span>
            </p>
          ) : null}
          <p style={{ margin: '2px 0 0', fontSize: 'var(--uk-text-sm)', color: sold ? 'var(--uk-color-text-muted)' : 'var(--uk-color-ink)' }}>
            <Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
          </p>
          {shades > 1 ? (
            <p style={{ display: 'flex', alignItems: 'center', gap: 7, margin: 0, fontSize: 12.5, color: 'var(--uk-color-text-muted)' }}>
              {dots.length ? (
                <span aria-hidden="true" className="shelf-swatches" style={{ display: 'inline-flex', gap: 3 }}>
                  {dots.map((c) => <SwatchDot key={c.id} swatch={c.swatch} />)}
                </span>
              ) : null}
              {t('shelf.shades', { count: shades })}
            </p>
          ) : null}
          {hint ? (
            <p style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontSize: 12.5, fontWeight: 600, color: 'var(--uk-color-accent)' }}>
              <Icon name="return" size={14} />
              {hint}
            </p>
          ) : null}
        </div>
      </a>
      {o.quick ? <div className="shelf-add" style={{ marginTop: 14 }}><CardAction p={p} t={t} plans={o.plans} sold={sold} full /></div> : null}
    </li>
  );
}

// The card's button: a quick add (or "Choose options"); on a subscription shelf, "Subscribe", a link to the product to
// pick a plan (a quick add buys once).
function CardAction({ p, t, plans, sold, full }: { p: ProductData; t: Translate; plans: boolean; sold: boolean; full: boolean }) {
  if (!plans) return <QuickAdd product={p} labels={{ add: t('product.add_to_cart'), choose: t('product.choose') }} full={full} />;
  if (sold || !t('product.subscribe')) return null;
  return full ? (
    <a className="uk-button uk-button--secondary uk-button--full uk-sell-add" href={p.url}>
      {t('product.subscribe')}
      <span className="uk-visually-hidden">{`, ${p.name}`}</span>
    </a>
  ) : (
    <a className="uk-button uk-button--primary" href={p.url}>
      {t('product.subscribe')}
      <span className="uk-visually-hidden">{`, ${p.name}`}</span>
    </a>
  );
}

// A shelf of one product: a wide card, its photo beside its details (with its subscription plans on a subscription shelf).
function Feature({ p, t, o, level }: { p: ProductData; t: Translate; o: CardOptions; level: 2 | 3 }) {
  const sold = !!p.price && !p.available;
  const tags = (p.tags ?? []).filter((tag) => o.badges.includes(tag.trim().toLowerCase())).slice(0, 2);
  const line = [attrOf(p, o.subtitle)?.values.slice(0, 2).join(', '), attrOf(p, o.size)?.values[0]].filter(Boolean).join(' · ');
  const plans = p.purchase?.subscription?.plans ?? [];
  const save = plans.reduce((m, pl) => Math.max(m, typeof pl.savings === 'number' ? pl.savings : 0), 0);
  const hint = !o.hint || !plans.length || sold ? '' : save ? t('shelf.subscribe_save', { percent: save }) : t('shelf.subscribe');
  const rating = o.rating && p.rating && p.rating.count > 0 ? p.rating : null;
  const average = rating ? String(Math.round(rating.average * 10) / 10) : '';
  return (
    <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 0.85fr) minmax(0, 1.15fr)', gap: 'clamp(24px, 5vw, 72px)', alignItems: 'center', padding: 'clamp(16px, 3vw, 32px)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)' }}>
      <a href={p.url} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ width: '100%', maxWidth: 420, justifySelf: 'center', aspectRatio: '4 / 5' }}>
        {p.image ? <Image image={p.image} alt="" sizes="(max-width: 900px) 90vw, 420px" /> : <Icon name="droplet" size={48} />}
      </a>
      <div style={{ display: 'grid', gap: 'var(--uk-space-3)', justifyItems: 'start' }}>
        {sold || tags.length ? (
          <span style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {sold ? <Badge tone="plain" text={t('product.sold_out')} /> : null}
            {tags.map((tag) => <Badge key={tag} tone="tag" text={capital(tag)} />)}
          </span>
        ) : null}
        {level === 3
          ? <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-md)', lineHeight: 1.05, color: 'var(--uk-color-heading)' }}><a href={p.url} style={{ color: 'inherit', textDecoration: 'none' }}>{p.name}</a></h3>
          : <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-md)', lineHeight: 1.05, color: 'var(--uk-color-heading)' }}><a href={p.url} style={{ color: 'inherit', textDecoration: 'none' }}>{p.name}</a></h2>}
        {line ? <p style={{ margin: 0, color: 'var(--uk-color-text-muted)' }}>{line}</p> : null}
        {rating ? (
          <p style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
            <Stars value={rating.average} size={15} />
            <span aria-hidden="true">{`${average} ${t('shelf.reviews_short', { count: rating.count })}`}</span>
            <span className="uk-visually-hidden">{t('product.rating', { average, count: String(rating.count) })}</span>
          </p>
        ) : null}
        <p style={{ margin: 0, fontSize: 'var(--uk-text-lg)' }}><Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} /></p>
        {hint ? (
          <p style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0, fontWeight: 600, color: 'var(--uk-color-accent)' }}>
            <Icon name="return" size={16} />
            {hint}
          </p>
        ) : null}
        {o.plans && plans.length ? (
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
            {plans.slice(0, 4).map((pl) => <li key={pl.id} style={{ padding: '6px 12px', borderRadius: 999, background: 'var(--uk-color-accent-soft)', color: 'var(--uk-color-accent)', fontSize: 13, fontWeight: 600 }}>{`${pl.name} · ${pl.price.formatted}`}</li>)}
          </ul>
        ) : null}
        {p.summary ? <p style={{ margin: 0, maxWidth: '52ch', color: 'var(--uk-color-text-muted)' }}>{p.summary}</p> : null}
        {o.quick ? <div style={{ marginTop: 'var(--uk-space-2)' }}><CardAction p={p} t={t} plans={o.plans} sold={sold} full={false} /></div> : null}
      </div>
    </div>
  );
}

export default function ProductShelf(props: Props) {
  const { t } = props;
  const anchor = useId();
  const list = props.products && typeof props.products === 'object' ? props.products : null;
  const all = Array.isArray(list?.items) ? list!.items.filter((p) => p && typeof p.id === 'string') : [];
  const items = props.only === 'subscription' ? all.filter((p) => (p.purchase?.subscription?.plans ?? []).length > 0) : all;
  const search = props.search_box === 'show';
  const main = !!list && ((list.sort_options ?? []).length > 0 || (list.filters ?? []).length > 0 || (list.active_filters ?? []).length > 0 || search);
  if (!items.length && !main) return null;

  // the theme's settings (every one, defaults filled in; a value of the wrong kind, or site data without theme settings,
  // is the schema's default)
  const ts = props.site?.theme_settings ?? {};
  const flag = (id: string, fallback: boolean) => (typeof ts[id] === 'boolean' ? ts[id] as boolean : fallback);
  const named = (id: string, fallback: string) => words(typeof ts[id] === 'string' ? ts[id] as string : fallback);
  const o: CardOptions = {
    badges: named('card_badge_tags', 'bestseller, new, limited edition'), subtitle: named('benefit_attribute', 'Benefit'), size: named('size_attribute', 'Size'),
    shades: named('shade_options', 'Shade, Colour, Color'), rating: flag('card_rating', true), quick: flag('card_quick_add', true), hint: flag('card_subscribe_line', true),
    swap: flag('card_photo_hover', true), plans: props.only === 'subscription',
  };
  const cols = props.columns === '2' ? 2 : props.columns === '3' ? 3 : 4;
  const sizes = cols === 2 ? '(max-width: 900px) calc(50vw - 34px), 600px' : cols === 3 ? '(max-width: 900px) calc(50vw - 34px), 400px' : '(max-width: 900px) calc(50vw - 34px), 300px';
  const row = props.layout === 'row' && !main;
  const level = props.heading || search ? 3 : 2;
  const filters = list?.filters ?? [];
  const chosen = (list?.active_filters ?? []).flatMap((a) => {
    const u = safeUrl(a.remove_url);
    return u && u.startsWith('/') ? [{ label: a.label, href: back(u, anchor) }] : [];
  });
  const quick = named('quick_filters', 'Skin type, Concern');
  const quickRows = filters
    .filter((f) => f.type === 'select' && (quick.includes(f.label.trim().toLowerCase()) || quick.includes(f.id.toLowerCase())))
    .map((f) => ({
      id: f.id, label: f.label,
      options: f.options.flatMap((op): ChipItem[] => {
        const u = safeUrl(op.url);
        return u && u.startsWith('/') ? [{ value: op.value, label: op.label, count: op.count, picked: op.selected === true, href: back(u, anchor) }] : [];
      }),
    }))
    .filter((r) => r.options.length);
  const base = safeUrl(filters[0]?.action);
  const nav = { clear: base && base.startsWith('/') ? back(base, anchor) : '', link: safeUrl(props.link_href) ? props.link_href : '' };
  const count = main && props.show_count !== 'hide' && list
    ? (search && list.query ? t('search.results', { count: list.total, query: list.query }) : t('collection.count', { count: list.total }))
    : '';
  const sortLabels = {
    label: t('sort.label'), apply: t('common.apply'), featured: search ? t('search.sort_best_match') : t('sort.featured'), best_selling: t('sort.best_selling'),
    newest: t('sort.newest'), price_asc: t('sort.price_low'), price_desc: t('sort.price_high'), name: t('sort.name'),
  };
  // an empty list says why: no match for the chosen filters or the search, or nothing in the category (a search page
  // with no query yet says nothing)
  const empty = chosen.length ? t('filter.empty') : search ? (list?.query ? t('search.empty') : '') : t('collection.empty');
  const showFilters = main && props.show_filters !== 'hide' && filters.length > 0;
  const showSort = main && props.show_sort !== 'hide';

  return (
    <section id={anchor} style={{ padding: main ? 'var(--uk-space-5) 0 var(--uk-section-sm)' : 'var(--uk-section-sm) 0', background: toneOf(props.tone), ...sectionColours(props) }}>
      <Container>
        {search ? (
          <div style={{ maxWidth: 720, margin: '0 0 var(--uk-space-6)' }}>
            <Heading level={1} size="lg">{t('search.search')}</Heading>
            <SearchBox query={list?.query} labels={{ field: t('search.field'), button: t('search.search') }} />
          </div>
        ) : null}
        {props.eyebrow || props.heading || props.intro || (nav.link && props.link_label) ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 'var(--uk-space-3) var(--uk-space-6)', marginBottom: 'var(--uk-space-6)' }}>
            <div style={{ maxWidth: 640 }}>
              {props.eyebrow ? <Eyebrow>{props.eyebrow}</Eyebrow> : null}
              {props.heading ? <Heading level={2} size="lg">{props.heading}</Heading> : null}
              {props.intro ? <p style={{ margin: 'var(--uk-space-2) 0 0', color: 'var(--uk-color-text-muted)' }}>{props.intro}</p> : null}
            </div>
            {nav.link && props.link_label ? (
              <a className="uk-link" href={nav.link} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {props.link_label}
                <Icon name="arrow" size={16} />
              </a>
            ) : null}
          </div>
        ) : null}

        {main && quickRows.length ? (
          <nav aria-label={t('shelf.quick') || undefined} style={{ display: 'grid', gap: 'var(--uk-space-3)', marginBottom: 'var(--uk-space-5)' }}>
            {quickRows.map((f) => (
              <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--uk-space-3)', minWidth: 0 }}>
                <span style={{ flex: 'none', width: 'clamp(76px, 12vw, 108px)', fontSize: 11.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{f.label}</span>
                <div style={{ position: 'relative', display: 'flex', gap: 8, flex: '1 1 auto', minWidth: 0, overflowX: 'auto', scrollSnapType: 'x proximity', padding: '2px 2px 6px' }}>
                  {f.options.map((op) => <Chip key={op.value} item={op} more={t('filter.count_word')} />)}
                </div>
              </div>
            ))}
          </nav>
        ) : null}

        {main && (count || showSort || showFilters) ? (
          <div style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--uk-space-3)', padding: 'var(--uk-space-3) 0', borderTop: '1px solid var(--uk-color-line)', borderBottom: '1px solid var(--uk-color-line)', marginBottom: 'var(--uk-space-5)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--uk-space-4)' }}>
              {showFilters ? (
                <details className="uk-nav-dropdown shelf-filter" style={{ position: 'static' }}>
                  <summary style={{ gap: 8, minHeight: 40, padding: '0 16px', borderRadius: 'var(--uk-radius-pill)', border: 'var(--uk-border-width, 1px) solid var(--uk-color-outline)', fontSize: 14, color: 'var(--uk-color-ink)' }}>
                    {t('filter.button')}
                    {chosen.length ? <span style={{ minWidth: 20, padding: '3px 6px', borderRadius: 999, background: 'var(--uk-color-accent)', color: 'var(--uk-color-on-accent)', fontSize: 11, fontWeight: 700, lineHeight: 1, textAlign: 'center' }}>{String(chosen.length)}</span> : null}
                    <Icon name="chevron" size={16} />
                  </summary>
                  <div style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0, zIndex: 15, maxHeight: '70vh', overflow: 'auto', padding: 'var(--uk-space-5)', border: '1px solid var(--uk-color-line)', borderRadius: 'var(--uk-radius-md)', background: 'var(--uk-color-surface)', boxShadow: '0 24px 48px color-mix(in srgb, var(--uk-color-ink) 14%, transparent)' }}>
                    <div style={{ maxWidth: 560 }}>
                      <FilterForm list={list} labels={{ apply: t('common.apply'), min: t('filter.min'), max: t('filter.max'), count: t('filter.count_word'), remove: t('filter.remove') }} anchor={anchor} />
                    </div>
                  </div>
                </details>
              ) : null}
              {count ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{count}</p> : null}
            </div>
            {showSort ? <SortSelect list={list} labels={sortLabels} anchor={anchor} /> : null}
          </div>
        ) : null}

        {main && chosen.length ? (
          <ul aria-label={t('shelf.chosen') || undefined} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, margin: '0 0 var(--uk-space-5)', padding: 0, listStyle: 'none' }}>
            {chosen.map((c) => (
              <li key={c.href}>
                <a href={c.href} rel="nofollow" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 34, padding: '0 12px', borderRadius: 'var(--uk-radius-pill)', fontSize: 14, lineHeight: 1, textDecoration: 'none', background: 'var(--uk-color-muted-bg)', color: 'var(--uk-color-ink)' }}>
                  <span className="uk-visually-hidden">{`${t('filter.remove')} `}</span>
                  {c.label}
                  <span aria-hidden="true">×</span>
                </a>
              </li>
            ))}
            {nav.clear && chosen.length > 1 ? (
              <li><a className="uk-link" href={nav.clear} rel="nofollow" style={{ marginLeft: 6 }}>{t('shelf.clear')}</a></li>
            ) : null}
          </ul>
        ) : null}

        {items.length === 1 && !main ? (
          <Feature p={items[0]} t={t} o={o} level={level} />
        ) : items.length ? (
          row ? (
            <ul
              className="uk-grid--products"
              style={{
                position: 'relative', display: 'grid', gridAutoFlow: 'column', gap: 'var(--uk-space-5)', overflowX: 'auto', scrollSnapType: 'x mandatory',
                gridAutoColumns: cols === 2 ? 'max(calc((100% - 24px) / 2), min(72%, 300px))' : cols === 3 ? 'max(calc((100% - 48px) / 3), min(46%, 220px))' : 'max(calc((100% - 72px) / 4), min(46%, 200px))',
                margin: 0, padding: '0 0 var(--uk-space-4)', listStyle: 'none',
              }}
            >
              {items.map((p) => <Card key={p.id} p={p} t={t} o={o} level={level} sizes={sizes} priority={false} />)}
            </ul>
          ) : (
            <ul className={`uk-grid uk-grid--${cols} uk-grid--products`} style={{ columnGap: 'var(--uk-space-5)' }}>
              {items.map((p, i) => <Card key={p.id} p={p} t={t} o={o} level={level} sizes={sizes} priority={main && i < cols} />)}
            </ul>
          )
        ) : (
          empty ? (
            <div style={{ padding: 'var(--uk-space-7) 0', textAlign: 'center', color: 'var(--uk-color-text-muted)' }}>
              <p style={{ margin: '0 0 var(--uk-space-4)' }}>{empty}</p>
              {chosen.length && nav.clear ? <a className="uk-link" href={nav.clear} rel="nofollow">{t('shelf.clear')}</a> : null}
            </div>
          ) : null
        )}

        {main && list ? (
          <div style={{ marginTop: 'var(--uk-space-7)' }}>
            <Pagination list={list} prev={t('pagination.previous')} next={t('pagination.next')} label={t('pagination.label')} page={t('pagination.page')} of={t('pagination.of')} anchor={anchor} />
          </div>
        ) : null}
      </Container>
    </section>
  );
}

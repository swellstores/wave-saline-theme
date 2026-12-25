import { CardRating, Container, Eyebrow, Heading, Icon, Image, Price, QuickAdd, sectionColours } from 'ui-kit';
import type { ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';

// Routines as numbered steps: a morning and an evening routine side by side (or one), or, on a product page, the product
// in its routine with its cross-sells. Each step is a product the merchant picks (or a list's products): its step name is
// the one typed here for its place, else its own attribute (default "Routine step": Cleanse, Treat...), and steps named by
// that attribute are put in the step order. With no second list picked, the first list splits by another attribute
// (default "Routine time": AM, PM or Both), so morning and evening routines build themselves from product data. Each
// step has its photo, name, a reviews app's stars under the name (with the Star rating theme setting on, as on the
// shelves' cards), price and a quick add; the routine's total is Swell's prices added up (shown only when every
// step has a price in one currency). A native bundle product can be offered as the whole routine. Nothing when a routine
// has fewer than two steps.
export const schema = {
  label: 'Routine steps',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'Your routine' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Morning and evening, step by step' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'mode', type: 'select', label: 'Show', help: 'Product shows this product with its cross-sells.', options: ['two', 'one', 'product'], default: 'two' },
    { id: 'first_label', type: 'text', label: 'First routine\'s name', default: 'Morning' },
    { id: 'first_products', type: 'product_list', label: 'First routine\'s products, in order', max: 24 },
    { id: 'first_steps', type: 'text', label: 'First routine\'s step names, in order', help: 'Separate names with commas.' },
    { id: 'second_label', type: 'text', label: 'Second routine\'s name', default: 'Evening' },
    { id: 'second_products', type: 'product_list', label: 'Second routine\'s products, in order', max: 12 },
    { id: 'second_steps', type: 'text', label: 'Second routine\'s step names, in order', help: 'Separate names with commas.' },
    { id: 'product', type: 'product', label: 'Product', help: 'For the product routine.', default: 'current' },
    { id: 'pairs', type: 'product_list', label: 'Its routine', help: 'For the product routine. By default, its cross-sells.', max: 5, default: { from: 'cross_sells', limit: 4 } },
    { id: 'step_attribute', type: 'text', label: 'Product attribute naming its step', default: 'Routine step' },
    { id: 'step_order', type: 'text', label: 'Step order', help: 'Separate names with commas.', default: 'Cleanse, Tone, Exfoliate, Treat, Serum, Eye, Moisturise, Moisturize, Oil, Protect, SPF' },
    { id: 'time_attribute', type: 'text', label: 'Product attribute naming its time of day', default: 'Routine time' },
    { id: 'first_match', type: 'text', label: 'Times in the first routine', help: 'Separate times with commas.', default: 'AM, Morning, Day, Both' },
    { id: 'second_match', type: 'text', label: 'Times in the second routine', help: 'Separate times with commas.', default: 'PM, Evening, Night, Both' },
    { id: 'only_steps', type: 'select', label: 'Leave out products without a step name', options: ['no', 'yes'], default: 'no' },
    { id: 'set', type: 'product', label: 'The whole routine as one product', help: 'A bundle.' },
    { id: 'total', type: 'select', label: 'Routine total', options: ['show', 'hide'], default: 'show' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'blush', 'sea', 'white'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null; set?: ProductData | null;
  first_products?: ProductList | null; second_products?: ProductList | null; pairs?: ProductList | null;
  eyebrow?: string; heading?: string; intro?: string; mode?: string; first_label?: string; first_steps?: string; second_label?: string; second_steps?: string;
  step_attribute?: string; step_order?: string; time_attribute?: string; first_match?: string; second_match?: string; only_steps?: string; total?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};
type Step = { p: ProductData; label: string; here: boolean };
type Routine = { key: string; label: string; steps: Step[]; icon: 'sun' | 'moon' | 'none' };

// A step's stars (ui-kit CardRating), small and tight under the name
export const styles = `
& .uk-card-rating { margin: 0; font-size: 12.5px; line-height: inherit; }
& .uk-card-rating .uk-stars svg { width: 13px; height: 13px; }
`;

const toneOf = (tone?: string) => (tone === 'blush' ? 'var(--uk-color-muted-bg)' : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : undefined);
const words = (s: string | undefined): string[] => (s ?? '').split(',').map((w) => w.trim()).filter(Boolean);
const lower = (a: string[]) => a.map((w) => w.toLowerCase());
const attrOf = (p: ProductData, names: string[]) => (p.attributes ?? []).find((a) => names.includes(a.name.trim().toLowerCase()) || names.includes(a.id.toLowerCase()));
const itemsOf = (l: ProductList | null | undefined) => (l && Array.isArray(l.items) ? l.items.filter((p) => p && typeof p.id === 'string') : []);

// A list's products as steps: the typed name for each place, else the product's step attribute. Attribute-named steps
// keep one product per step (the first in the list; the page's own product comes first, so it keeps its step) and go in
// the step order (unknown steps after the known ones, as listed), so a whole catalog still reads as one routine.
function stepsOf(items: ProductData[], typed: string[], attr: string[], order: string[], only: boolean, here: string | null): Step[] {
  const all = items.map((p, i) => ({ p, label: typed[i] ?? attrOf(p, attr)?.values[0] ?? '', here: !!here && p.url === here }));
  const kept = only ? all.filter((s) => s.label) : all;
  if (typed.length) return kept.slice(0, 6);
  const seen = new Set<string>();
  const one = kept.filter((s) => {
    const k = s.label.trim().toLowerCase();
    if (!k) return true;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const rank = (s: Step) => {
    const i = order.indexOf(s.label.trim().toLowerCase());
    return i < 0 ? order.length : i;
  };
  return one.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i).map((x) => x.s).slice(0, 6);
}

// A routine's total: Swell's prices added up, when every step has one in the same currency.
function totalOf(steps: Step[], locale: string | undefined): string {
  const prices = steps.map((s) => s.p.price);
  if (!prices.length || prices.some((m) => !m) || new Set(prices.map((m) => m!.currency)).size !== 1) return '';
  const sum = prices.reduce((n, m) => n + m!.amount, 0);
  try {
    // the mark after an Arabic price keeps its "US$" together, as the store's own prices do
    return new Intl.NumberFormat(locale || 'en-US', { style: 'currency', currency: prices[0]!.currency }).format(sum).replace(/([\u200f\u0660-\u0669].*[A-Z]\p{Sc})$/u, '$1\u200e');
  } catch {
    return '';
  }
}

function Glyph({ name }: { name: 'sun' | 'moon' }) {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {name === 'sun' ? (
        <>
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
        </>
      ) : (
        <path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" />
      )}
    </svg>
  );
}

function StepRow({ s, i, t, stars }: { s: Step; i: number; t: Translate; stars: boolean }) {
  const number = String(i + 1).padStart(2, '0');
  return (
    <li style={{ display: 'grid', gridTemplateColumns: '36px 64px minmax(0, 1fr)', gap: 'var(--uk-space-4)', alignItems: 'center', padding: 'var(--uk-space-4) 0', borderTop: i ? '1px solid var(--uk-color-line)' : '0' }}>
      <span aria-hidden="true" style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 30, lineHeight: 1, color: 'var(--uk-color-accent)' }}>{number}</span>
      <a href={s.p.url} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ aspectRatio: '4 / 5', borderRadius: '999px 999px 10px 10px' }}>
        {s.p.image ? <Image image={s.p.image} alt="" sizes="72px" /> : <Icon name="droplet" size={24} />}
      </a>
      <div style={{ display: 'grid', gap: 4, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 11.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>
          {s.label ? <span className="uk-visually-hidden">{`${t('routine.step', { number: i + 1 })}: `}</span> : null}
          {s.label || t('routine.step', { number: i + 1 })}
        </p>
        <p style={{ margin: 0, fontWeight: 600, lineHeight: 1.35 }}><a href={s.p.url} style={{ color: 'var(--uk-color-ink)', textDecoration: 'none' }}>{s.p.name}</a></p>
        {stars ? <CardRating rating={s.p.rating} label={(average, count) => t('product.rated', { average, count })} /> : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--uk-space-2) var(--uk-space-3)', fontSize: 'var(--uk-text-sm)' }}>
          <Price price={s.p.price} compare={s.p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
          {s.here ? (
            <span style={{ padding: '6px 12px', borderRadius: 999, background: 'var(--uk-color-accent-soft)', color: 'var(--uk-color-accent)', fontSize: 12, fontWeight: 700 }}>{t('routine.here')}</span>
          ) : s.p.price && !s.p.available ? (
            <span style={{ fontSize: 12.5, color: 'var(--uk-color-text-muted)' }}>{t('product.sold_out')}</span>
          ) : (
            <QuickAdd product={s.p} labels={{ add: t('product.quick_add'), choose: t('product.choose') }} />
          )}
        </div>
      </div>
    </li>
  );
}

export default function RoutineSteps(p: Props) {
  const { t, site } = p;
  const stars = site?.theme_settings?.card_rating !== false;
  const attr = lower(words(p.step_attribute));
  const order = lower(words(p.step_order));
  const only = p.only_steps === 'yes';
  let routines: Routine[] = [];
  if (p.mode === 'product') {
    const item = p.product && typeof p.product === 'object' ? p.product : null;
    const pairs = itemsOf(p.pairs).filter((x) => !item || x.id !== item.id);
    if (item && pairs.length) routines = [{ key: 'product', label: '', steps: stepsOf([item, ...pairs], [], attr, order, false, item.url), icon: 'none' }];
  } else {
    // with no second list, the first splits by its products' time of day (a product without one is in both)
    const firstItems = itemsOf(p.first_products);
    let firstList = firstItems;
    let secondList = itemsOf(p.second_products);
    const time = lower(words(p.time_attribute));
    if (p.mode !== 'one' && !secondList.length && time.length && firstItems.some((x) => attrOf(x, time))) {
      const when = (x: ProductData, m: string[]) => {
        const a = attrOf(x, time);
        return !a || a.values.some((v) => m.includes(v.trim().toLowerCase()));
      };
      const fm = lower(words(p.first_match));
      const sm = lower(words(p.second_match));
      firstList = firstItems.filter((x) => when(x, fm));
      secondList = firstItems.filter((x) => when(x, sm));
    }
    const first = { key: 'first', label: p.first_label ?? '', steps: stepsOf(firstList, words(p.first_steps), attr, order, only, null), icon: 'sun' as const };
    const second = { key: 'second', label: p.second_label ?? '', steps: stepsOf(secondList, words(p.second_steps), attr, order, only, null), icon: 'moon' as const };
    routines = p.mode === 'one' ? [first] : [first, second];
  }
  routines = routines.filter((r) => r.steps.length >= 2);
  // the whole routine as one product: beside a routine, or on its own when it is a native bundle
  const chosen = p.set && typeof p.set === 'object' ? p.set : null;
  const set = chosen && (routines.length || chosen.type === 'bundle') ? chosen : null;
  if (!routines.length && !set) return null;
  const two = routines.length > 1;

  return (
    <section style={{ padding: 'var(--uk-section-md) 0', background: toneOf(p.tone), ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || p.intro ? (
          <div style={{ maxWidth: 640, margin: two ? '0 auto var(--uk-space-7)' : '0 0 var(--uk-space-6)', textAlign: two ? 'center' : 'start' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading level={2} size="lg">{p.heading}</Heading> : null}
            {p.intro ? <p style={{ margin: 'var(--uk-space-2) 0 0', color: 'var(--uk-color-text-muted)' }}>{p.intro}</p> : null}
          </div>
        ) : null}
        {routines.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: two ? 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' : 'minmax(0, 1fr)', gap: 'var(--uk-space-5)', maxWidth: two ? undefined : 760 }}>
            {routines.map((r) => {
              const total = p.total !== 'hide' ? totalOf(r.steps, site?.locale) : '';
              return (
                <div key={r.key} style={{ padding: 'clamp(20px, 3vw, 36px)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)' }}>
                  {r.label ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--uk-space-3)', marginBottom: 'var(--uk-space-2)' }}>
                      {r.icon !== 'none' ? <span style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: 999, background: 'var(--uk-color-accent-soft)', color: 'var(--uk-color-accent)' }}><Glyph name={r.icon} /></span> : null}
                      <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-md)', lineHeight: 1, color: 'var(--uk-color-heading)' }}>{r.label}</h3>
                    </div>
                  ) : null}
                  <ol style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                    {r.steps.map((s, i) => <StepRow key={`${s.p.id}-${i}`} s={s} i={i} t={t} stars={stars} />)}
                  </ol>
                  {total ? (
                    <p style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--uk-space-3)', margin: 'var(--uk-space-2) 0 0', paddingTop: 'var(--uk-space-4)', borderTop: '1px solid var(--uk-color-line-strong)', fontSize: 'var(--uk-text-sm)', fontWeight: 600 }}>
                      <span style={{ color: 'var(--uk-color-text-muted)' }}>{t('routine.total')}</span>
                      <span>{total}</span>
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
        {set ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(72px, 112px) minmax(0, 1fr)', gap: 'var(--uk-space-5)', alignItems: 'center', marginTop: routines.length ? 'var(--uk-space-5)' : 0, maxWidth: two ? undefined : 760, padding: 'clamp(16px, 3vw, 28px)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-accent-soft)' }}>
            <a href={set.url} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ aspectRatio: '4 / 5', borderRadius: '999px 999px 12px 12px' }}>
              {set.image ? <Image image={set.image} alt="" sizes="112px" /> : <Icon name="gift" size={32} />}
            </a>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--uk-space-3) var(--uk-space-5)' }}>
              <div style={{ display: 'grid', gap: 4 }}>
                <p style={{ margin: 0, fontSize: 11.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-accent)' }}>{t('routine.set')}</p>
                <p style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.1 }}><a href={set.url} style={{ color: 'var(--uk-color-heading)', textDecoration: 'none' }}>{set.name}</a></p>
                <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
                  <Price price={set.price} compare={set.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
                  {set.bundle.length ? <span>{t('collection.count', { count: set.bundle.reduce((n, b) => n + b.quantity, 0) })}</span> : null}
                </p>
              </div>
              <QuickAdd product={set} labels={{ add: t('product.add_to_cart'), choose: t('product.choose') }} />
            </div>
          </div>
        ) : null}
      </Container>
    </section>
  );
}

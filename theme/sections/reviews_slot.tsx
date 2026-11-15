import { AppEmbed, Container, Heading, Icon, sectionColours } from 'ui-kit';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';

// Reviews come from a reviews app (Swell's storefront API doesn't expose native reviews): the rating the platform reads
// into the product (product.rating) as a summary, beside the app's own widget (its list and its form), which the
// merchant picks by the app's and the widget's ids. Its anchor is where the product's stars link. Nothing without a
// rating or a widget: no empty reviews heading, and never invented reviews.
export const schema = {
  label: 'Reviews',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'heading', type: 'text', label: 'Heading (empty: the store text\'s)' },
    { id: 'app', type: 'text', label: 'Reviews app (its id, from the app\'s page)' },
    { id: 'block', type: 'text', label: 'Reviews app widget (its id)' },
    { id: 'anchor', type: 'text', label: 'Anchor (the product\'s stars link to it)', default: 'reviews' },
    { id: 'tone', type: 'select', label: 'Background', options: ['white', 'page', 'blush', 'sea'], default: 'white' },
    { id: 'background_colour', type: 'color', label: 'Background colour' },
    { id: 'text_colour', type: 'color', label: 'Text colour' },
    { id: 'accent_colour', type: 'color', label: 'Accent colour' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null; heading?: string; app?: string; block?: string; anchor?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const toneOf = (tone?: string) => (tone === 'page' ? undefined : tone === 'blush' ? 'var(--uk-color-muted-bg)' : tone === 'sea' ? 'var(--uk-color-accent-soft)' : 'var(--uk-color-surface)');

export default function ReviewsSlot(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return null;
  const rating = item.rating && item.rating.count > 0 ? item.rating : null;
  const app = /^[a-z0-9_-]{1,40}$/.test(p.app ?? '') ? p.app! : '';
  const block = /^[a-z0-9_]{1,40}$/.test(p.block ?? '') ? p.block! : '';
  const widget = !!(app && block);
  if (!rating && !widget) return null;
  const anchor = /^[A-Za-z][\w-]{0,40}$/.test(p.anchor ?? '') ? p.anchor : undefined;
  const average = rating ? Math.round(rating.average * 10) / 10 : 0;
  const share = Math.max(0, Math.min(100, Math.round((average / 5) * 1000) / 10));

  return (
    <section id={anchor} style={{ padding: 'var(--uk-section-sm) 0', background: toneOf(p.tone), scrollMarginTop: 24, ...sectionColours(p) }}>
      <Container>
        <div style={{ display: 'grid', gridTemplateColumns: widget && rating ? 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))' : 'minmax(0, 1fr)', gap: 'var(--uk-space-7)', alignItems: 'start' }}>
          <div style={{ maxWidth: widget ? 320 : undefined, textAlign: widget ? 'left' : 'center' }}>
            <Heading level={2} size="lg">{p.heading || t('reviews.title')}</Heading>
            {rating ? (
              <div style={{ display: 'grid', justifyItems: widget ? 'start' : 'center', gap: 'var(--uk-space-2)', marginTop: 'var(--uk-space-4)' }}>
                <p style={{ display: 'flex', alignItems: 'baseline', gap: 10, margin: 0 }}>
                  <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(56px, 7vw, 76px)', lineHeight: 0.9, color: 'var(--uk-color-heading)' }}>{String(average)}</span>
                  <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('reviews.out_of')}</span>
                </p>
                <span aria-hidden="true" style={{ position: 'relative', display: 'inline-flex', color: 'var(--uk-color-line-strong)' }}>
                  <span style={{ display: 'inline-flex', gap: 3 }}>{[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={22} />)}</span>
                  <span style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: `${share}%`, overflow: 'hidden', display: 'inline-flex', gap: 3, color: 'var(--uk-color-highlight)' }}>
                    {[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={22} />)}
                  </span>
                </span>
                <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('reviews.based_on', { count: rating.count })}</p>
              </div>
            ) : null}
          </div>
          {widget ? <AppEmbed app={app} block={block} props={{ product_id: item.id, product_slug: item.slug }} minHeight={320} /> : null}
        </div>
      </Container>
    </section>
  );
}

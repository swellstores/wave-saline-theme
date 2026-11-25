import type { SectionContext, Translate } from 'ui-kit';
import { Icon, sectionProduct } from 'ui-kit';

// A product section's block: a reviews app's stars (filled to the average) and count, as a link to the page's
// reviews (#reviews). Nothing without a rating.
export const schema = { label: 'Rating', icon: 'star', fields: [] } as const;

type Props = { t: Translate; section?: SectionContext };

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

export default function ReviewStars({ t, section }: Props) {
  const item = sectionProduct(section);
  const rating = item?.rating && item.rating.count > 0 ? item.rating : null;
  if (!rating) return null;
  const average = String(Math.round(rating.average * 10) / 10);
  return (
    <a href="#reviews" style={{ display: 'inline-flex', alignItems: 'center', justifySelf: 'start', gap: 8, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-ink)', textDecoration: 'none' }}>
      <Stars value={rating.average} />
      <span aria-hidden="true" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{`${average} ${t('shelf.reviews_short', { count: rating.count })}`}</span>
      <span className="uk-visually-hidden">{t('product.rating', { average, count: String(rating.count) })}</span>
    </a>
  );
}

import type { SectionContext, Translate } from 'ui-kit';
import { sectionProduct, Stars } from 'ui-kit';

// A product section's block: a reviews app's stars (filled to the nearest half; colors in the section's styles) and
// count, as a link to the page's reviews (#reviews). Nothing without a rating.
export const schema = { label: 'Rating', icon: 'star', fields: [] } as const;

type Props = { t: Translate; section?: SectionContext };

export default function ReviewStars({ t, section }: Props) {
  const item = sectionProduct(section);
  const rating = item?.rating && item.rating.count > 0 ? item.rating : null;
  if (!rating) return null;
  const average = String(Math.round(rating.average * 10) / 10);
  return (
    <a href="#reviews" style={{ display: 'inline-flex', alignItems: 'center', justifySelf: 'start', gap: 8, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-ink)', textDecoration: 'none' }}>
      <Stars average={rating.average} size={16} />
      <span aria-hidden="true" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{`${average} ${t('shelf.reviews_short', { count: rating.count })}`}</span>
      <span className="uk-visually-hidden">{t('product.rating', { average, count: String(rating.count) })}</span>
    </a>
  );
}

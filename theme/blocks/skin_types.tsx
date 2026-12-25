import type { SectionContext, Translate } from 'ui-kit';
import { sectionProduct } from 'ui-kit';

// A product section's block: the skin types the product suits (the attribute named), each a link to the products
// filtered by it. Nothing without any.
export const schema = {
  label: 'Skin types',
  icon: 'tag',
  fields: [
    { id: 'attribute', type: 'text', label: 'Skin type attribute', help: 'Shown as links.', default: 'Skin type' },
  ],
} as const;

type Props = { t: Translate; section?: SectionContext; attribute?: string };

export default function SkinTypes({ t, section, attribute }: Props) {
  const item = sectionProduct(section);
  const names = (attribute ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
  const skin = item && names.length ? (item.attributes ?? []).find((a) => names.includes(a.name.trim().toLowerCase()) || names.includes(a.id.toLowerCase())) : undefined;
  if (!skin || !skin.values.length) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
      <span style={{ marginInlineEnd: 4, fontSize: 11.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{t('ingredients.suits')}</span>
      {skin.values.map((v) => (
        <a
          key={v} href={`/products?filter_${encodeURIComponent(skin.id)}=${encodeURIComponent(v)}`}
          style={{ display: 'inline-flex', alignItems: 'center', minHeight: 32, padding: '0 12px', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-accent-soft)', color: 'var(--uk-color-accent)', fontSize: 13.5, fontWeight: 600, textDecoration: 'none' }}
        >
          {v}
        </a>
      ))}
    </div>
  );
}

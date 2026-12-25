import { Fragment } from 'react';
import type { SectionContext, SiteInfo } from 'ui-kit';
import { sectionProduct } from 'ui-kit';

// A product section's block: one line under the name, the product's benefit and its size (the attributes the theme
// settings name: benefit_attribute and size_attribute, as for the cards), "Hydrating, Plumping · 50 ml". Nothing
// without either.
export const schema = { label: 'Benefit and size', icon: 'text', fields: [] } as const;

type Props = { site?: SiteInfo; section?: SectionContext };

const words = (s: string): string[] => s.split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);

export default function ProductBenefit({ site, section }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const ts = site?.theme_settings ?? {};
  const attrOf = (names: string[]) => (item.attributes ?? []).find((a) => names.includes(a.name.trim().toLowerCase()) || names.includes(a.id.toLowerCase()));
  const benefit = words(typeof ts.benefit_attribute === 'string' ? ts.benefit_attribute : 'Benefit');
  const size = words(typeof ts.size_attribute === 'string' ? ts.size_attribute : 'Size');
  const line = [attrOf(benefit)?.values.slice(0, 2).join(', '), attrOf(size)?.values[0]].filter(Boolean);
  if (!line.length) return null;
  return <p style={{ margin: '-6px 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{line.map((x, i) => <Fragment key={i}>{i ? ' · ' : null}<bdi>{x}</bdi></Fragment>)}</p>;
}

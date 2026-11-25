import type { SiteInfo, Translate } from 'ui-kit';
import { countryNames, Icon } from 'ui-kit';

// A product section's block: the store's own facts, where it ships (its countries) and its refund policy (a link),
// as the store has them. Nothing without either.
export const schema = { label: 'Store facts', icon: 'list', fields: [] } as const;

type Props = { t: Translate; site?: SiteInfo };

export default function StoreFacts({ t, site }: Props) {
  const refund = (site?.store?.policies ?? []).find((x) => x.id === 'refund');
  const countries = site?.store?.countries ?? [];
  const ships = countries.length > 1 ? t('details.ships_to', { count: countries.length }) : countries.length === 1 ? t('details.ships_within', { country: countryNames(site?.locale)(countries[0]) }) : '';
  if (!refund && !ships) return null;
  return (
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
  );
}

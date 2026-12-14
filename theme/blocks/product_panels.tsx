import type { SectionContext, TextBlock, Translate } from 'ui-kit';
import { Icon, RichText, sectionProduct } from 'ui-kit';

// A product section's block: folding panels from the product: its description's opening ("Overview"), one panel per
// heading in the description (How to use, Ingredients...), the attributes named here that the description doesn't
// cover, then the merchant's panels for every product. The first is open unless set otherwise. Nothing without any.
export const schema = {
  label: 'Description panels',
  icon: 'list',
  fields: [
    { id: 'attributes', type: 'text', label: 'Attributes shown as folding panels', help: 'Separate names with commas.', default: 'How to use, Ingredients' },
    { id: 'open_first', type: 'select', label: 'First panel open', options: ['yes', 'no'], default: 'yes' },
    {
      id: 'details', type: 'list', label: 'Panels on every product', help: 'Put product facts in the product description.', max: 4,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
  ],
} as const;

type Props = { t: Translate; section?: SectionContext; attributes?: string; open_first?: string; details?: { title?: string; body?: string }[] };
type Panel = { title: string; blocks: TextBlock[]; text: string };

const words = (s: string | undefined): string[] => (s ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);

export default function ProductPanels({ t, section, attributes, open_first, details }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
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
  for (const name of words(attributes)) {
    const a = (item.attributes ?? []).find((x) => x.name.trim().toLowerCase() === name || x.id.toLowerCase() === name);
    if (a && !titles.has(a.name.trim().toLowerCase())) {
      titles.add(a.name.trim().toLowerCase());
      panels.push({ title: a.name, blocks: [], text: a.values.join(', ') });
    }
  }
  for (const d of details ?? []) if (d && d.title && d.body) panels.push({ title: d.title, blocks: [], text: d.body });
  const folds = [...(intro.some((b) => b.text) ? [{ title: t('details.overview'), blocks: intro, text: '' }] : []), ...panels.filter((x) => x.blocks.length || x.text)];
  if (!folds.length) return null;
  return (
    <div style={{ borderTop: '1px solid var(--uk-color-line)' }}>
      {folds.map((f, i) => (
        <details key={`${f.title}-${i}`} className="uk-disclosure" open={i === 0 && open_first !== 'no'}>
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
  );
}

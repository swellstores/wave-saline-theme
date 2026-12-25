import { Container, Eyebrow, Heading, Image, sectionColours } from 'ui-kit';
import type { ImageData, ProductData, SiteInfo, Translate } from 'ui-kit';

// How to use a product, as numbered steps: from the part of its description under a "How to use" heading (its list
// items are the steps; paragraphs show as text), else from an attribute of that name (each value a step, or numbered
// "1. … 2. …" text split into steps), else the steps typed here (for a page that isn't a product's). An optional
// texture or application photo sits beside them in an arch. Nothing when there are no steps.
export const schema = {
  label: 'How to use',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'The ritual' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the heading from Store text.' },
    { id: 'match', type: 'text', label: 'Description heading or attribute to read', help: 'Separate names with commas.', default: 'How to use, Directions, Application' },
    { id: 'image', type: 'image', label: 'Image', help: 'For example, a texture or an application photo.' },
    { id: 'steps', type: 'list', label: 'Steps', help: 'Shown when the product has no steps of its own.', max: 6, item: [{ id: 'text', type: 'textarea', label: 'Step' }], default: [] },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'blush', 'sea', 'white'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null; image?: ImageData | null;
  eyebrow?: string; heading?: string; match?: string; steps?: { text?: string }[]; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const toneOf = (tone?: string) => (tone === 'blush' ? 'var(--uk-color-muted-bg)' : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : undefined);

// The steps and text a product gives: its description's part under a matching heading, else a matching attribute.
function fromProduct(item: ProductData | null, names: string[]): { steps: string[]; text: string[] } {
  if (!item) return { steps: [], text: [] };
  const steps: string[] = [];
  const text: string[] = [];
  let inside = false;
  for (const b of item.description ?? []) {
    if (!b || typeof b.text !== 'string') continue;
    if (b.kind === 'h') {
      if (inside) break;
      inside = names.includes(b.text.trim().toLowerCase());
    } else if (inside && b.text.trim()) {
      if (b.kind === 'li') steps.push(b.text.trim());
      else if (b.kind === 'p' || b.kind === 'quote') text.push(b.text.trim());
    }
  }
  if (steps.length || text.length) return { steps, text };
  const a = (item.attributes ?? []).find((x) => names.includes(x.name.trim().toLowerCase()) || names.includes(x.id.toLowerCase()));
  if (!a) return { steps: [], text: [] };
  if (a.values.length > 1) return { steps: a.values, text: [] };
  const one = a.values[0] ?? '';
  const numbered = one.split(/(?:^|\s)\d{1,2}[.)]\s+/).map((s) => s.trim()).filter(Boolean);
  return numbered.length > 1 ? { steps: numbered, text: [] } : { steps: [], text: one ? [one] : [] };
}

// A step's number (for the eye; screen readers hear "Step 1") and its words.
function StepBody({ n, text, label }: { n: number; text: string; label: string }) {
  return (
    <>
      <span aria-hidden="true" style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 44, lineHeight: 1, color: 'var(--uk-color-accent)' }}>{String(n).padStart(2, '0')}</span>
      <p style={{ margin: 0, lineHeight: 1.6 }}>
        {label ? <span className="uk-visually-hidden">{`${label}: `}</span> : null}
        {text}
      </p>
    </>
  );
}

export default function HowToUse(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  const names = (p.match ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
  const own = fromProduct(item, names);
  const typed = (p.steps ?? []).map((s) => (s?.text ?? '').trim()).filter(Boolean);
  const steps = own.steps.length || own.text.length ? own.steps : typed;
  const text = own.steps.length || own.text.length ? own.text : [];
  if (!steps.length && !text.length) return null;
  const image = p.image && typeof p.image === 'object' ? p.image : null;
  const title = p.heading || t('usage.title');

  const body = (
    <div>
      {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
      {title ? <Heading level={2} size="lg">{title}</Heading> : null}
      {text.map((x, i) => <p key={i} style={{ margin: 'var(--uk-space-3) 0 0', maxWidth: '62ch', color: 'var(--uk-color-text-muted)' }}>{x}</p>)}
      {steps.length ? (
        <ol style={{ display: 'grid', gridTemplateColumns: image ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: image ? 0 : 'var(--uk-space-5)', margin: 'var(--uk-space-6) 0 0', padding: 0, listStyle: 'none' }}>
          {steps.map((s, i) => (image ? (
            <li key={i} style={{ display: 'grid', gridTemplateColumns: '56px minmax(0, 1fr)', gap: 'var(--uk-space-4)', alignItems: 'baseline', padding: 'var(--uk-space-4) 0', borderTop: '1px solid var(--uk-color-line)' }}>
              <StepBody n={i + 1} text={s} label={t('usage.step', { number: i + 1 })} />
            </li>
          ) : (
            <li key={i} style={{ display: 'grid', gap: 'var(--uk-space-3)', alignContent: 'start', paddingTop: 'var(--uk-space-4)', borderTop: '1px solid var(--uk-color-line-strong)' }}>
              <StepBody n={i + 1} text={s} label={t('usage.step', { number: i + 1 })} />
            </li>
          )))}
        </ol>
      ) : null}
    </div>
  );

  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-sm) 0', background: toneOf(p.tone), ...sectionColours(p) }}>
      <Container>
        {image ? (
          <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1.2fr)', gap: 'clamp(28px, 5vw, 80px)', alignItems: 'center' }}>
            <div className="uk-media" style={{ width: '100%', aspectRatio: '4 / 5', maxWidth: 460, justifySelf: 'center', borderRadius: '999px 999px var(--uk-radius-image, 18px) var(--uk-radius-image, 18px)' }}>
              <Image image={image} sizes="(max-width: 900px) 90vw, 460px" />
            </div>
            {body}
          </div>
        ) : body}
      </Container>
    </section>
  );
}

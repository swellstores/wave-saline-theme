import { Container, Eyebrow, Heading, Image, sectionColours } from 'ui-kit';
import type { ImageData, ProductData, SiteInfo, Translate } from 'ui-kit';

// Before and after photos side by side, labeled, with a caption and the merchant's small print. The pairs come from the
// product's own photos whose captions start with "before" and "after" (the first before with the first after, and so
// on; the after photo's caption, without the word, is the pair's caption: "After: 8 weeks" → "8 weeks"), so each
// product shows its own results; or from photos uploaded here. Nothing without a pair, never stand-in results.
export const schema = {
  label: 'Before and after',
  fields: [
    { id: 'product', type: 'product', label: 'Product', help: 'Uses its photos captioned before and after.', default: 'current' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Before and after' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'before_word', type: 'text', label: 'Caption word of a before photo', default: 'before' },
    { id: 'after_word', type: 'text', label: 'Caption word of an after photo', default: 'after' },
    {
      id: 'pairs', type: 'list', label: 'Photo pairs', help: 'Shown in place of the product\'s own photos.', max: 4,
      item: [
        { id: 'before', type: 'image', label: 'Before' },
        { id: 'after', type: 'image', label: 'After' },
        { id: 'caption', type: 'text', label: 'Caption' },
      ],
      default: [],
    },
    { id: 'disclaimer', type: 'text', label: 'Small print', default: 'Individual results vary.' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'blush', 'sea', 'white'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null;
  eyebrow?: string; heading?: string; text?: string; before_word?: string; after_word?: string;
  pairs?: { before?: ImageData | null; after?: ImageData | null; caption?: string }[]; disclaimer?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};
type Pair = { before: ImageData; after: ImageData; caption: string };

const toneOf = (tone?: string) => (tone === 'blush' ? 'var(--uk-color-muted-bg)' : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : undefined);
const isImage = (v: unknown): v is ImageData => !!v && typeof v === 'object' && typeof (v as ImageData).url === 'string' && (v as ImageData).url !== '';

function Photo({ image, label }: { image: ImageData; label: string }) {
  return (
    <div className="uk-media" style={{ aspectRatio: '4 / 5' }}>
      <Image image={image} alt={image.alt || label} sizes="(max-width: 900px) 50vw, 440px" />
      {label ? (
        <span style={{ position: 'absolute', top: 10, insetInlineStart: 10, padding: '6px 11px', borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', lineHeight: 1 }}>{label}</span>
      ) : null}
    </div>
  );
}

export default function BeforeAfter(p: Props) {
  const { t } = p;
  const typed: Pair[] = (p.pairs ?? []).flatMap((x) => (x && isImage(x.before) && isImage(x.after) ? [{ before: x.before, after: x.after, caption: x.caption ?? '' }] : []));
  let pairs = typed;
  if (!pairs.length) {
    const item = p.product && typeof p.product === 'object' ? p.product : null;
    const bw = (p.before_word ?? '').trim().toLowerCase();
    const aw = (p.after_word ?? '').trim().toLowerCase();
    const starts = (im: ImageData, w: string) => !!w && (im.alt ?? '').trim().toLowerCase().startsWith(w);
    const photos = (item?.images ?? []).filter(isImage);
    const befores = photos.filter((im) => starts(im, bw));
    const afters = photos.filter((im) => starts(im, aw));
    pairs = befores.slice(0, Math.min(befores.length, afters.length, 4)).map((b, i) => ({
      before: b, after: afters[i], caption: (afters[i].alt ?? '').trim().slice(aw.length).replace(/^[\s:–—-]+/, ''),
    }));
  }
  if (!pairs.length) return null;
  const many = pairs.length > 1;

  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-sm) 0', background: toneOf(p.tone), ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || p.text ? (
          <div style={{ maxWidth: 640, margin: '0 auto var(--uk-space-6)', textAlign: 'center' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading level={2} size="lg">{p.heading}</Heading> : null}
            {p.text ? <p style={{ margin: 'var(--uk-space-2) 0 0', color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
          </div>
        ) : null}
        <div style={{ display: 'grid', gridTemplateColumns: many ? 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' : 'minmax(0, 1fr)', gap: 'var(--uk-space-6)', maxWidth: many ? undefined : 880, margin: '0 auto' }}>
          {pairs.map((pair, i) => (
            <figure key={`${pair.after.url}-${i}`} style={{ margin: 0 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 'clamp(6px, 1vw, 12px)' }}>
                <Photo image={pair.before} label={t('results.before')} />
                <Photo image={pair.after} label={t('results.after')} />
              </div>
              {pair.caption ? <figcaption style={{ marginTop: 'var(--uk-space-3)', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', textAlign: 'center' }}>{pair.caption}</figcaption> : null}
            </figure>
          ))}
        </div>
        {p.disclaimer ? <p style={{ margin: 'var(--uk-space-5) 0 0', fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)', textAlign: 'center' }}>{p.disclaimer}</p> : null}
      </Container>
    </section>
  );
}

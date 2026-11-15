import { Button, Container, Eyebrow, Heading, Icon, Image, sectionColours } from 'ui-kit';
import type { ImageData, SiteInfo, Translate } from 'ui-kit';

// The brand's own words beside a photo in an arch (or a rounded frame): eyebrow, heading, text, up to four short points
// and a link. The merchant's story and claims, typed here; without a photo the theme's art fills the frame.
export const schema = {
  label: 'Story split',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'Our approach' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Fewer steps, better skin days' },
    { id: 'text', type: 'textarea', label: 'Text', default: 'We make a small range of products that work well together, so your routine stays simple and you always know what each step is for.' },
    { id: 'points', type: 'list', label: 'Points', max: 4, item: [{ id: 'text', type: 'text', label: 'Point' }], default: [] },
    { id: 'link_label', type: 'text', label: 'Link label', default: 'Read our story' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/pages/about' },
    { id: 'image', type: 'image', label: 'Image' },
    { id: 'image_side', type: 'select', label: 'Image side', options: ['left', 'right'], default: 'left' },
    { id: 'shape', type: 'select', label: 'Image shape', options: ['arch', 'rounded'], default: 'arch' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'blush', 'sea', 'white'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background colour' },
    { id: 'text_colour', type: 'color', label: 'Text colour' },
    { id: 'accent_colour', type: 'color', label: 'Accent colour' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; image?: ImageData | null;
  eyebrow?: string; heading?: string; text?: string; points?: { text?: string }[]; link_label?: string; link_href?: string; image_side?: string; shape?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const toneOf = (tone?: string) => (tone === 'blush' ? 'var(--uk-color-muted-bg)' : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : undefined);

export default function StorySplit(p: Props) {
  const image = p.image && typeof p.image === 'object' && p.image.url ? p.image : null;
  const points = (p.points ?? []).map((x) => (x?.text ?? '').trim()).filter(Boolean);
  if (!p.heading && !p.text && !image) return null;
  const right = p.image_side === 'right';
  const radius = p.shape === 'rounded' ? 'var(--uk-radius-lg)' : '999px 999px var(--uk-radius-image, 18px) var(--uk-radius-image, 18px)';

  return (
    <section style={{ padding: 'var(--uk-section-md) 0', background: toneOf(p.tone), ...sectionColours(p) }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gridAutoFlow: 'dense', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'center' }}>
          <div className="uk-media" style={{ gridColumn: right ? '-2 / -1' : undefined, width: '100%', maxWidth: 500, justifySelf: 'center', aspectRatio: '4 / 5', borderRadius: radius }}>
            {image ? <Image image={image} sizes="(max-width: 900px) 92vw, 500px" /> : <Icon name="leaf" size={48} />}
          </div>
          <div>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading level={2} size="xl">{p.heading}</Heading> : null}
            {p.text ? <p style={{ margin: 'var(--uk-space-4) 0 0', maxWidth: '34em', fontSize: 'var(--uk-text-lg)', lineHeight: 1.6, color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
            {points.length ? (
              <ul style={{ display: 'grid', gap: 'var(--uk-space-3)', margin: 'var(--uk-space-5) 0 0', padding: 0, listStyle: 'none' }}>
                {points.map((x, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <span style={{ display: 'grid', placeItems: 'center', flex: 'none', width: 26, height: 26, borderRadius: 999, background: 'var(--uk-color-accent-soft)', color: 'var(--uk-color-accent)' }}><Icon name="check" size={15} /></span>
                    <span style={{ paddingTop: 2 }}>{x}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {p.link_label && p.link_href ? <div style={{ marginTop: 'var(--uk-space-6)' }}><Button href={p.link_href} variant="secondary">{p.link_label}</Button></div> : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

import { Container, Eyebrow, Heading, Image, sectionColours } from 'ui-kit';
import type { ImageData, SiteInfo, Translate } from 'ui-kit';

// A skin quiz with no app and no script: each question is one of the store's filterable attributes (skin type,
// concern...), its answers that attribute's values, and the form opens the store's product list filtered by the answers
// (/products?filter_skin_type=Oily&filter_concern=Breakouts), where the chosen filters show and can be taken off. The
// answers must match the attribute's values in Swell (a value Swell doesn't have is ignored, so the list shows more
// products, never none). Any question can be skipped. (Reading the values from Swell on any page needs a core data
// change, requested on the theme build board.)
export const schema = {
  label: 'Skin quiz',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'Skin quiz' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Find your match in two questions' },
    { id: 'intro', type: 'textarea', label: 'Intro', default: 'Tell us about your skin and we\'ll show you the products made for it.' },
    { id: 'anchor', type: 'text', label: 'Anchor', help: 'A link to #this-name opens the quiz.', default: 'skin-quiz' },
    {
      id: 'questions', type: 'list', label: 'Questions', max: 4,
      item: [
        { id: 'question', type: 'text', label: 'Question' },
        { id: 'filter', type: 'text', label: 'Filter id', help: 'The attribute\'s id. For example, skin_type.' },
        { id: 'answers', type: 'text', label: 'Answers', help: 'The attribute\'s values. Separate them with commas.' },
        { id: 'choose', type: 'select', label: 'Answers to pick', options: ['one', 'several'], default: 'one' },
      ],
      default: [
        { question: 'What\'s your skin type?', filter: 'skin_type', answers: 'Dry, Oily, Combination, Normal, Sensitive', choose: 'one' },
        { question: 'What would you like to work on?', filter: 'concern', answers: 'Dryness, Breakouts, Dullness, Fine lines, Redness', choose: 'several' },
      ],
    },
    { id: 'image', type: 'image', label: 'Image', help: 'For the band layout.' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['band', 'page'], default: 'band' },
    { id: 'tone', type: 'select', label: 'Background', options: ['blush', 'page', 'sea', 'white'], default: 'blush' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// The answers darken their outline on hover (theme section styles); the change fades unless motion is reduced.
export const styles = `
& .uk-choice > input:not(:checked) + span:hover { border-color: var(--uk-color-ink); background: var(--uk-color-bg); }
@media (prefers-reduced-motion: no-preference) {
  & .uk-choice > span { transition: border-color .2s ease, background-color .2s ease, color .2s ease; }
}
`;

type Question = { question?: string; filter?: string; answers?: string; choose?: string };
type Props = {
  t: Translate; site?: SiteInfo; image?: ImageData | string | null;
  eyebrow?: string; heading?: string; intro?: string; anchor?: string; questions?: Question[]; layout?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};
type Answer = { value: string; label: string };

const toneOf = (tone?: string) => (tone === 'page' ? undefined : tone === 'sea' ? 'var(--uk-color-accent-soft)' : tone === 'white' ? 'var(--uk-color-surface)' : 'var(--uk-color-muted-bg)');
const FILTER_RE = /^[A-Za-z0-9_-]{1,64}$/;

export default function SkinQuiz(p: Props) {
  const { t } = p;
  const questions = (Array.isArray(p.questions) ? p.questions : []).flatMap((q) => {
    const id = (q?.filter ?? '').trim();
    if (!q || !q.question || !FILTER_RE.test(id)) return [];
    const answers: Answer[] = [...new Set((q.answers ?? '').split(',').map((a) => a.trim()).filter((a) => a && a.length <= 100))].map((a) => ({ value: a, label: a }));
    return answers.length ? [{ question: q.question, filter: id, several: q.choose === 'several', answers }] : [];
  });
  if (!questions.length) return null;
  const page = p.layout === 'page';
  const anchor = /^[A-Za-z][\w-]{0,40}$/.test(p.anchor ?? '') ? p.anchor : undefined;
  const image = p.image && typeof p.image === 'object' ? p.image : null;

  const form = (
    <form method="get" action="/products" style={{ display: 'grid', gap: 'var(--uk-space-6)', padding: page ? 0 : 'clamp(20px, 4vw, 40px)', borderRadius: 'var(--uk-radius-lg)', background: page ? undefined : 'var(--uk-color-surface)' }}>
      {questions.map((q, i) => (
        <fieldset key={`${q.filter}-${i}`} className="uk-option" style={{ gap: 'var(--uk-space-3)' }}>
          <legend style={{ display: 'grid', gap: 6, marginBottom: 'var(--uk-space-3)', padding: 0 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-accent)' }}>{t('quiz.question', { number: i + 1, total: questions.length })}</span>
            <span style={{ fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.15, color: 'var(--uk-color-heading)' }}>{q.question}</span>
          </legend>
          <div className="uk-choices">
            {q.answers.map((a) => (
              <label key={a.value} className="uk-choice">
                <input type={q.several ? 'checkbox' : 'radio'} name={`filter_${q.filter}`} value={a.value} />
                <span>{a.label}</span>
              </label>
            ))}
          </div>
          <p style={{ margin: 0, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>{q.several ? t('quiz.several') : t('quiz.one')}</p>
        </fieldset>
      ))}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--uk-space-3) var(--uk-space-5)' }}>
        <button type="submit" className="uk-button uk-button--primary">{t('quiz.submit')}</button>
        <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('quiz.note')}</p>
      </div>
    </form>
  );

  return (
    <section id={anchor} style={{ overflowWrap: 'anywhere', padding: page ? 'var(--uk-space-7) 0 var(--uk-section-md)' : 'var(--uk-section-md) 0', background: page ? undefined : toneOf(p.tone), scrollMarginTop: 24, ...sectionColours(p) }}>
      <Container>
        {page ? (
          <div style={{ maxWidth: 760, margin: '0 auto' }}>
            <div style={{ marginBottom: 'var(--uk-space-7)' }}>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading level={1} size="xl">{p.heading}</Heading> : null}
              {p.intro ? <p style={{ margin: 'var(--uk-space-3) 0 0', fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)' }}>{p.intro}</p> : null}
            </div>
            {form}
          </div>
        ) : (
          <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1.2fr)', gap: 'clamp(28px, 5vw, 72px)', alignItems: 'center' }}>
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading level={2} size="lg">{p.heading}</Heading> : null}
              {p.intro ? <p style={{ margin: 'var(--uk-space-3) 0 0', color: 'var(--uk-color-text-muted)' }}>{p.intro}</p> : null}
              {image ? (
                <div className="uk-media" style={{ marginTop: 'var(--uk-space-6)', maxWidth: 360, aspectRatio: '4 / 5', borderRadius: '999px 999px var(--uk-radius-image, 18px) var(--uk-radius-image, 18px)' }}>
                  <Image image={image} sizes="(max-width: 900px) 90vw, 360px" />
                </div>
              ) : null}
            </div>
            {form}
          </div>
        )}
      </Container>
    </section>
  );
}

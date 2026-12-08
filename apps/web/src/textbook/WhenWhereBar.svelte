<script lang="ts">
  import type { WhenWhereAnchor } from '../core/curriculum/schemas';
  import { i18n, t } from '../core/media/i18n';

  interface Props {
    anchor: WhenWhereAnchor;
    lessonTitle: string;
    kind: 'concept' | 'synthesis';
    durationMin: number;
  }

  let { anchor, lessonTitle, kind, durationMin }: Props = $props();

  const kindLabel = $derived(
    kind === 'synthesis' ? 'Chapter Synthesis Lab' : 'Concept Lesson',
  );
</script>

<section class="when-where-ribbon reveal-up" aria-label={t('textbook.anchor', undefined, $i18n.dict)}>
  <div class="when-where-meta">
    <span class="brass-badge">{kindLabel}</span>
    <span class="ribbon-pill-mono">
      <span class="chip-k">WHEN</span>
      <span>{anchor.eraLabel} · {anchor.yearsAgoLabel}</span>
    </span>
    <span class="ribbon-pill-mono">
      <span class="chip-k">WHERE</span>
      <span>{anchor.region}</span>
    </span>
    <span class="ribbon-duration">{durationMin} min</span>
  </div>

  <h1 class="font-serif ribbon-title">{lessonTitle}</h1>
  <p class="when-where-hook">{anchor.hookQuestion}</p>
</section>

<style>
  .when-where-ribbon {
    background: linear-gradient(180deg, var(--bg-card) 0%, var(--bg-folio) 100%);
    border: 1px solid var(--border-manuscript);
    border-top: 2px solid var(--border-brass);
    border-inline-start: 4px solid var(--brand-indigo);
    padding: 1.05rem 1.25rem;
    box-shadow: var(--shadow-folio);
  }

  .ribbon-pill-mono {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.22rem 0.62rem;
    border-radius: 999px;
    background-color: var(--bg-card);
    border: 1px solid var(--border-manuscript);
    font-family: var(--font-mono);
    font-size: 0.74rem;
    color: var(--ink-secondary);
  }

  .chip-k {
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--accent-terracotta-ink);
  }

  .ribbon-duration {
    margin-inline-start: auto;
    font-family: var(--font-mono);
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--ink-muted);
  }

  .ribbon-title {
    margin: 0.2rem 0 0;
    font-size: clamp(1.42rem, 2.8vw, 1.92rem);
    line-height: 1.15;
    color: var(--ink-primary);
  }

  .when-where-hook {
    margin-top: 0.4rem;
    padding-top: 0.55rem;
    border-top: 1px solid var(--border-manuscript);
    font-family: var(--font-serif);
    font-style: italic;
    font-size: 1.06rem;
    font-weight: 500;
    line-height: 1.45;
    color: var(--ink-secondary);
  }
</style>

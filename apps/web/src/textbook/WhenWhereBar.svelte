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

<section class="when-where-ribbon" aria-label={t('textbook.anchor', undefined, $i18n.dict)}>
  <div class="when-where-meta">
    <span class="brass-badge">{kindLabel}</span>
    <span class="ribbon-chip">
      <span class="chip-k">When:</span> {anchor.eraLabel} ({anchor.yearsAgoLabel})
    </span>
    <span class="ribbon-chip">
      <span class="chip-k">Where:</span> {anchor.region}
    </span>
    <span class="ribbon-duration">{durationMin} min</span>
  </div>

  <h1 class="font-serif ribbon-title">{lessonTitle}</h1>
  <p class="when-where-hook">{anchor.hookQuestion}</p>
</section>

<style>
  .ribbon-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    background-color: var(--bg-card);
    border: 1px solid var(--border-manuscript);
    font-size: 0.82rem;
    color: var(--ink-secondary);
  }

  .chip-k {
    font-weight: 700;
    color: var(--brand-indigo);
  }

  .ribbon-duration {
    margin-inline-start: auto;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--ink-muted);
  }

  .ribbon-title {
    margin: 0.15rem 0 0;
    font-size: clamp(1.3rem, 2.5vw, 1.7rem);
    color: var(--ink-primary);
  }
</style>

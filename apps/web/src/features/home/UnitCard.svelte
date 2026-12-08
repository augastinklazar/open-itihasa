<script lang="ts">
  import { navigate, routeHref } from '../../app/router';
  import { plateImageUrl } from '../../core/curriculum/loader';
  import type { NodeVisualState } from '../../core/curriculum/pathBuilder';
  import type { PathUnit } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import ProgressRing from '../../ui/ProgressRing.svelte';

  interface Props {
    unit: PathUnit;
    nodeStates: NodeVisualState[];
    competencies?: string[];
    score?: number;
    staggerIndex?: number;
    onJumpUnit?: (chapterId: string) => void;
  }

  let {
    unit,
    nodeStates,
    competencies = [],
    score = 0,
    staggerIndex = 0,
    onJumpUnit,
  }: Props = $props();

  const totalLessons = $derived(unit.nodes.length || 4);
  const completedCount = $derived(nodeStates.filter((n) => n.status === 'completed').length);
  const nextNode = $derived(
    nodeStates.find((n) => n.status === 'current') ??
      nodeStates[0] ?? { index: 0, status: 'available' },
  );
  const primaryPlateId = $derived(unit.plateIds[0] ?? null);
  const isUnderRevision = $derived(unit.edition_status === 'under_revision');
  const hasTraumaAdvisory = $derived(
    Boolean(unit.contentAdvisoryRequired || unit.contentAdvisory?.required),
  );
</script>

<article
  class="unit-card folio-card museum-frame-ticks scroll-reveal-card reveal-up"
  class:is-under-revision={isUnderRevision}
  style={`--stagger-index: ${Math.min(staggerIndex, 6)}`}
  id={`unit-${unit.id}`}
  aria-labelledby={`unit-title-${unit.id}`}
>
  <header class="unit-header">
    <div class="unit-lead">
      {#if primaryPlateId}
        <div class="relic-medallion" aria-hidden="true">
          <img
            src={plateImageUrl(primaryPlateId)}
            alt=""
            class="relic-medallion-img"
            loading="lazy"
            decoding="async"
          />
        </div>
      {/if}

      <div class="unit-info">
        <div class="badge-row">
          <span class="brass-badge">Class {unit.grade} · {unit.chapterNumber}</span>
          <span class="era-chip">{unit.era}</span>
          {#if unit.region}
            <span class="region-chip">{unit.region}</span>
          {/if}
          {#if isUnderRevision}
            <span class="revision-badge">
              {t('status.under_revision', undefined, $i18n.dict)}
            </span>
          {/if}
          {#if hasTraumaAdvisory}
            <span
              class="advisory-chip"
              title={unit.contentAdvisory?.summary ?? t('advisories.traumaAdvisoryBody', undefined, $i18n.dict)}
            >
              {t('path.reflectiveAdvisory', undefined, $i18n.dict)}
            </span>
          {/if}
        </div>

        <h3 id={`unit-title-${unit.id}`} class="unit-title">{unit.title}</h3>
        {#if unit.subtitle}
          <p class="unit-subtitle">{unit.subtitle}</p>
        {/if}
        <p class="spark-hook">{unit.sparkHook}</p>
      </div>
    </div>

    <div class="unit-ring-col">
      <ProgressRing
        value={completedCount}
        max={totalLessons}
        size={64}
        strokeWidth={6}
        tone={completedCount >= totalLessons ? 'emerald' : isUnderRevision ? 'terracotta' : 'brass'}
        label={`${unit.title}: ${completedCount} of ${totalLessons} lessons completed`}
      />
      <span class="ring-caption tabular-nums">
        {t('path.lessonsCount', { done: completedCount, total: totalLessons }, $i18n.dict)}
      </span>
      {#if score > 0}
        <span class="score-caption tabular-nums">
          {t('path.masteryPct', { score }, $i18n.dict)}
        </span>
      {/if}
    </div>
  </header>

  {#if isUnderRevision && unit.statusNote}
    <div
      class="unit-status-callout is-recall"
      role="note"
      aria-label={t('path.recallAdvisoryLabel', undefined, $i18n.dict)}
    >
      <strong>{t('path.recallAdvisoryLabel', undefined, $i18n.dict)}:</strong> {unit.statusNote}
    </div>
  {:else if unit.statusNote}
    <div class="unit-status-callout" role="note">
      {unit.statusNote}
    </div>
  {/if}

  <!-- 3 Concept Lessons + 1 Chapter Synthesis Lab (Zero Hard Locks) -->
  <ol class="lessons-grid" aria-label={`${unit.title} 4-lesson chapter sequence`}>
    {#each unit.nodes as lesson, idx (lesson.index)}
      {@const state = nodeStates[idx] ?? {
        index: lesson.index,
        status: 'available',
        bestAccuracy: 0,
        xpEarned: 0,
      }}
      {@const isSynthesis = lesson.lessonKind === 'synthesis' || lesson.kind === 'synthesis'}
      <li class="lesson-cell">
        <a
          href={routeHref({
            name: 'lesson',
            grade: unit.grade,
            slug: unit.slug,
            lessonIndex: lesson.index,
          })}
          class="lesson-tile"
          class:is-completed={state.status === 'completed'}
          class:is-current={state.status === 'current'}
          class:is-synthesis={isSynthesis}
          onclick={(e) => {
            e.preventDefault();
            playChime('tap');
            navigate({
              name: 'lesson',
              grade: unit.grade,
              slug: unit.slug,
              lessonIndex: lesson.index,
            });
          }}
        >
          <div class="lesson-top">
            <span class="lesson-kind-tag" class:synthesis-tag={isSynthesis}>
              {isSynthesis ? 'Synthesis Lab' : `Lesson ${idx + 1}`}
            </span>

            {#if state.status === 'completed'}
              <span class="lesson-state-badge done tabular-nums">
                ✓ {state.bestAccuracy > 0 ? `${state.bestAccuracy}%` : 'Done'}
              </span>
            {:else if state.status === 'current'}
              <span class="lesson-state-badge current">Up Next</span>
            {:else}
              <span class="lesson-state-badge open">Open</span>
            {/if}
          </div>

          <strong class="lesson-title">{lesson.title}</strong>
          <p class="lesson-sub">{lesson.subtitle}</p>

          <div class="lesson-meta tabular-nums">
            <span>~{lesson.durationMin} min</span>
            <span>·</span>
            <span>{lesson.challengeCount} check{lesson.challengeCount === 1 ? '' : 's'}</span>
          </div>
        </a>
      </li>
    {/each}
  </ol>

  {#if competencies.length > 0}
    <div class="comp-row" role="group" aria-label="NCF-SE Competencies">
      <span class="row-label">NCF-SE:</span>
      {#each competencies as comp (comp)}
        <span class="code-chip">{comp}</span>
      {/each}
    </div>
  {/if}

  {#if unit.crossLinks.length > 0}
    <div class="crosslinks-row" role="group" aria-label="Cross-Chapter Mental Map">
      <span class="row-label">Mental Map:</span>
      {#each unit.crossLinks as link (link.chapterId)}
        <a
          href={routeHref({ name: 'lesson', grade: link.grade, slug: link.slug, lessonIndex: 0 })}
          class="cross-badge"
          title={link.relation}
          onclick={(e) => {
            if (onJumpUnit) {
              const targetEl = document.getElementById(`unit-${link.chapterId}`);
              if (targetEl) {
                e.preventDefault();
                playChime('tap');
                onJumpUnit(link.chapterId);
              }
            }
          }}
        >
          <span>Class {link.grade}: {link.title}</span>
          <small>↔ {link.relation}</small>
        </a>
      {/each}
    </div>
  {/if}

  <footer class="unit-actions">
    <a
      class="btn-primary"
      href={routeHref({
        name: 'lesson',
        grade: unit.grade,
        slug: unit.slug,
        lessonIndex: nextNode.index,
      })}
    >
      {completedCount > 0 && completedCount < totalLessons
        ? `Continue Lesson ${nextNode.index + 1}`
        : completedCount >= totalLessons
          ? 'Review Chapter'
          : 'Start Lesson 1'}
    </a>

    <a
      class="btn-secondary"
      href={routeHref({ name: 'teacher', grade: unit.grade, slug: unit.slug })}
    >
      {t('path.teacherKit', undefined, $i18n.dict)}
    </a>
  </footer>
</article>

<style>
  .unit-card {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    border-inline-start-width: 5px;
    background: linear-gradient(155deg, var(--bg-card) 0%, var(--bg-folio) 100%);
    min-width: 0;
  }

  .unit-card.is-under-revision {
    border-inline-start-color: var(--accent-terracotta);
  }

  .unit-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }

  .unit-lead {
    flex: 1 1 280px;
    min-width: 0;
    display: flex;
    align-items: flex-start;
    gap: 0.85rem;
  }

  .relic-medallion {
    position: relative;
    flex: 0 0 64px;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    padding: 4px;
    background: radial-gradient(circle at 32% 28%, var(--bg-elevated) 0%, var(--bg-folio) 100%);
    border: 1.5px solid var(--border-brass);
    box-shadow: inset 0 0 0 1px var(--border-manuscript), var(--shadow-folio);
    overflow: hidden;
    display: grid;
    place-items: center;
    transition: transform 280ms var(--ease-spring-spatial);
  }

  .unit-card:hover .relic-medallion {
    transform: scale(1.04);
  }

  .relic-medallion-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    border-radius: 50%;
    display: block;
  }

  .unit-info {
    flex: 1 1 200px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .badge-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.38rem;
  }

  .era-chip,
  .region-chip {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--ink-secondary);
    padding: 0.14rem 0.48rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    border: 1px solid var(--border-manuscript);
    max-width: 100%;
  }

  .region-chip {
    color: var(--ink-muted);
  }

  .revision-badge {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    color: #ffffff;
    background-color: var(--accent-terracotta);
    border: 1px solid var(--accent-terracotta-ink);
    padding: 0.14rem 0.5rem;
    border-radius: var(--radius-sm);
  }

  :global([data-theme='high-contrast']) .revision-badge {
    color: #0b0f14;
  }

  .advisory-chip {
    font-size: 0.74rem;
    font-weight: 700;
    color: var(--accent-terracotta-ink);
    padding: 0.14rem 0.5rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--accent-terracotta);
    background-color: var(--bg-elevated);
  }

  .unit-title {
    margin: 0.12rem 0 0;
    font-size: clamp(1.2rem, 1.8vw, 1.42rem);
    letter-spacing: -0.02em;
  }

  .unit-subtitle {
    margin: 0;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--brand-indigo);
    line-height: 1.38;
  }

  .spark-hook {
    margin: 0;
    color: var(--ink-secondary);
    font-size: 0.94rem;
    line-height: 1.5;
  }

  .unit-status-callout {
    font-size: 0.84rem;
    line-height: 1.45;
    padding: 0.55rem 0.8rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    border: 1px solid var(--border-manuscript);
    border-inline-start: 3px solid var(--border-brass);
    color: var(--ink-secondary);
  }

  .unit-status-callout.is-recall {
    border-color: var(--accent-terracotta);
    border-inline-start-width: 4px;
    background-color: var(--bg-folio);
    color: var(--ink-primary);
  }

  .unit-ring-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
    flex-shrink: 0;
  }

  .ring-caption {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--ink-secondary);
  }

  .score-caption {
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--accent-emerald);
  }

  .lessons-grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(210px, 100%), 1fr));
    gap: 0.65rem;
  }

  .lesson-cell {
    display: flex;
    min-width: 0;
  }

  .lesson-tile {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.8rem 0.9rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    text-decoration: none;
    transition: border-color var(--transition-fast), transform 260ms var(--ease-spring-spatial),
      box-shadow var(--transition-fast);
  }

  .lesson-tile:hover {
    border-color: var(--brand-indigo);
    transform: translateY(-2px);
    box-shadow: var(--shadow-folio);
    color: var(--ink-primary);
  }

  .lesson-tile:active {
    transform: scale(0.97);
  }

  @media (max-width: 520px) {
    .relic-medallion {
      flex-basis: 52px;
      width: 52px;
      height: 52px;
    }
  }

  .lesson-tile.is-current {
    border: 2px solid var(--brand-indigo);
    box-shadow: var(--shadow-folio);
  }

  .lesson-tile.is-completed {
    border-color: var(--accent-emerald);
  }

  .lesson-tile.is-synthesis {
    background-color: var(--bg-card);
    border-style: solid;
    border-inline-start: 4px solid var(--accent-brass);
  }

  .lesson-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.4rem;
  }

  .lesson-kind-tag {
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--ink-muted);
  }

  .lesson-kind-tag.synthesis-tag {
    color: var(--accent-brass-ink);
  }

  .lesson-state-badge {
    font-size: 0.7rem;
    font-weight: 800;
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio);
    color: var(--ink-secondary);
  }

  .lesson-state-badge.current {
    background-color: var(--brand-indigo);
    border-color: var(--brand-indigo-deep);
    color: #ffffff;
  }

  :global([data-theme='high-contrast']) .lesson-state-badge.current {
    color: #0b0f14;
  }

  .lesson-state-badge.done {
    background-color: var(--accent-emerald);
    border-color: var(--accent-emerald);
    color: #ffffff;
  }

  :global([data-theme='high-contrast']) .lesson-state-badge.done {
    color: #0b0f14;
  }

  .lesson-title {
    font-size: 0.96rem;
    line-height: 1.3;
    color: var(--ink-primary);
  }

  .lesson-sub {
    margin: 0;
    font-size: 0.8rem;
    line-height: 1.4;
    color: var(--ink-secondary);
  }

  .lesson-meta {
    margin-top: auto;
    padding-top: 0.25rem;
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.74rem;
    font-weight: 700;
    color: var(--ink-muted);
  }

  .comp-row,
  .crosslinks-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.82rem;
  }

  .row-label {
    font-weight: 700;
    color: var(--ink-muted);
  }

  .code-chip {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    padding: 0.12rem 0.4rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    border: 1px solid var(--border-manuscript);
    color: var(--brand-indigo);
    font-weight: 600;
  }

  .cross-badge {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    max-width: 100%;
    padding: 0.28rem 0.68rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    background-color: var(--bg-card);
    color: var(--brand-indigo);
    text-decoration: none;
    font-size: 0.78rem;
    font-weight: 700;
    transition: border-color var(--transition-fast), color var(--transition-fast),
      transform 220ms var(--ease-spring-spatial), box-shadow var(--transition-fast);
  }

  .cross-badge:hover {
    border-color: var(--accent-terracotta);
    color: var(--accent-terracotta-ink);
    transform: translateY(-1px);
    box-shadow: var(--shadow-folio);
  }

  .cross-badge:active {
    transform: scale(0.97);
  }

  .cross-badge small {
    font-weight: 500;
    color: var(--ink-muted);
  }

  .unit-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    padding-top: 0.2rem;
  }

  .unit-actions a {
    text-decoration: none;
  }
</style>

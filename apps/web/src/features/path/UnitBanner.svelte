<script lang="ts">
  import { routeHref } from '../../app/router';
  import type { PathUnit } from '../../core/content/schemas';
  import { playChime } from '../../core/media/audio';
  import ProgressRing from '../../ui/ProgressRing.svelte';

  interface Props {
    unit: PathUnit;
    competencies?: string[];
    completedNodes: number;
    score?: number;
    onJumpUnit?: (chapterId: string) => void;
  }

  let { unit, competencies = [], completedNodes, score = 0, onJumpUnit }: Props = $props();

  const totalNodes = $derived(unit.nodes.length || 5);
  const completionPct = $derived(Math.round((completedNodes / totalNodes) * 100));
</script>

<header class="unit-banner folio-card" id={`unit-${unit.id}`}>
  <div class="banner-top">
    <div class="banner-info">
      <div class="badge-row">
        <span class="brass-badge">Class {unit.grade} · {unit.chapterNumber}</span>
        <span class="era-chip">{unit.era}</span>
        {#if unit.contentAdvisory?.required}
          <span class="advisory-chip" title={unit.contentAdvisory.summary}>
            Reflective Advisory
          </span>
        {/if}
      </div>

      <h3 class="unit-title">{unit.title}</h3>
      <p class="spark-hook">{unit.sparkHook}</p>
    </div>

    <div class="banner-ring-col">
      <ProgressRing
        value={completedNodes}
        max={totalNodes}
        size={64}
        strokeWidth={6}
        tone={completedNodes >= totalNodes ? 'emerald' : 'brass'}
        label={`${unit.title}: ${completedNodes} of ${totalNodes} nodes completed`}
      />
      <span class="ring-caption">{completedNodes}/{totalNodes} Nodes</span>
      {#if score > 0}
        <span class="score-caption">{score}% Mastery</span>
      {/if}
    </div>
  </div>

  {#if competencies.length > 0}
    <div class="comp-row" aria-label="NCF-SE Competencies">
      <span class="row-label">NCF-SE:</span>
      {#each competencies as comp (comp)}
        <span class="code-chip">{comp}</span>
      {/each}
    </div>
  {/if}

  {#if unit.crossLinks.length > 0}
    <div class="crosslinks-row" aria-label="Connected Chapters">
      <span class="row-label">Connects To:</span>
      {#each unit.crossLinks as link (link.chapterId)}
        <a
          href={routeHref({ name: 'lesson', grade: link.grade, slug: link.slug, nodeIndex: 0 })}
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
          <small>· {link.relation}</small>
        </a>
      {/each}
    </div>
  {/if}

  <div class="banner-actions">
    <a
      class="btn-primary"
      href={routeHref({
        name: 'lesson',
        grade: unit.grade,
        slug: unit.slug,
        nodeIndex: Math.min(4, completedNodes),
      })}
    >
      {completedNodes > 0 && completedNodes < totalNodes
        ? `Continue Node ${completedNodes + 1}`
        : completedNodes >= totalNodes
          ? 'Review Unit'
          : 'Start 1. The Spark'}
    </a>

    <a
      class="btn-secondary"
      href={routeHref({ name: 'teacher', grade: unit.grade, slug: unit.slug })}
    >
      40-Min Teacher Kit
    </a>
  </div>
</header>

<style>
  .unit-banner {
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
    border-inline-start-width: 5px;
    background: linear-gradient(135deg, var(--bg-card) 0%, var(--bg-folio) 100%);
  }

  .banner-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }

  .banner-info {
    flex: 1 1 260px;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .badge-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .era-chip {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--ink-secondary);
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    border: 1px solid var(--border-manuscript);
  }

  .advisory-chip {
    font-size: 0.76rem;
    font-weight: 700;
    color: var(--accent-terracotta-ink);
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--accent-terracotta);
    background-color: var(--bg-elevated);
  }

  .unit-title {
    margin: 0.15rem 0 0;
    font-size: 1.25rem;
  }

  .spark-hook {
    margin: 0;
    color: var(--ink-secondary);
    font-size: 0.94rem;
  }

  .banner-ring-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
    flex-shrink: 0;
  }

  .ring-caption {
    font-size: 0.76rem;
    font-weight: 700;
    color: var(--ink-secondary);
  }

  .score-caption {
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--accent-emerald);
  }

  .comp-row,
  .crosslinks-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .row-label {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--ink-muted);
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .code-chip {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.15rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    border: 1px solid var(--border-manuscript);
    color: var(--brand-indigo);
  }

  .cross-badge {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.78rem;
    font-weight: 700;
    padding: 0.25rem 0.6rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    background-color: var(--bg-elevated);
    color: var(--brand-indigo);
    text-decoration: none;
  }

  .cross-badge:hover {
    border-color: var(--accent-terracotta);
    color: var(--accent-terracotta-ink);
  }

  .cross-badge small {
    font-weight: 500;
    color: var(--ink-muted);
  }

  .banner-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    padding-top: 0.25rem;
  }

  .banner-actions a {
    text-decoration: none;
  }
</style>

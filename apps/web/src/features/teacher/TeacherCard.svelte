<script lang="ts">
  import { navigate, routeHref } from '../../app/router';
  import {
    loadChapterMeta,
    loadChapterRetrievalCards,
    loadChapterTeacherGuide,
  } from '../../core/curriculum/loader';
  import type { ChapterMeta, GradeLevel, RetrievalCard } from '../../core/curriculum/schemas';
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';

  interface Props {
    grade: GradeLevel;
    slug: string;
  }

  interface ParsedSection {
    heading: string;
    items: string[];
  }

  let { grade, slug }: Props = $props();

  let meta = $state<ChapterMeta | null>(null);
  let guideMarkdown = $state('');
  let sampleQuestions = $state<RetrievalCard[]>([]);
  let loading = $state(true);
  let loadError = $state<string | null>(null);

  $effect(() => {
    const g = grade;
    const s = slug;
    let cancelled = false;
    loading = true;
    loadError = null;

    void Promise.all([
      loadChapterMeta(g, s),
      loadChapterTeacherGuide(g, s),
      loadChapterRetrievalCards(g, s).catch(() => null),
    ])
      .then(([loadedMeta, guideText, retrieval]) => {
        if (cancelled) return;
        meta = loadedMeta;
        guideMarkdown = guideText;
        sampleQuestions = (retrieval?.cards ?? []).slice(0, 3);
        loading = false;
      })
      .catch((err) => {
        if (!cancelled) {
          loadError = err instanceof Error ? err.message : 'Unable to load Teacher Card.';
          loading = false;
        }
      });

    return () => {
      cancelled = true;
    };
  });

  function stripInlineMarkdown(line: string): string {
    return line
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/`(.+?)`/g, '$1')
      .trim();
  }

  const parsedGuide = $derived.by(() => {
    const sections: ParsedSection[] = [];
    let current: ParsedSection | null = null;
    const lines = guideMarkdown.replace(/\r\n/g, '\n').split('\n');

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      if (line.startsWith('# ') && !line.startsWith('## ')) {
        continue;
      }
      if (line.startsWith('## ')) {
        current = { heading: stripInlineMarkdown(line.slice(3)), items: [] };
        sections.push(current);
        continue;
      }
      const cleaned = stripInlineMarkdown(line.replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, ''));
      if (!current) {
        current = { heading: 'Lesson Overview', items: [] };
        sections.push(current);
      }
      current.items.push(cleaned);
    }
    return sections;
  });

  function enterSmartboardAndLaunch() {
    settings.setSmartboardMode(true);
    navigate({ name: 'lesson', grade, slug, lessonIndex: 0 });
  }
</script>

<div class="container-lab teacher-layout">
  <div class="top-bar no-print">
    <a class="btn-secondary" href={routeHref({ name: 'lesson', grade, slug, lessonIndex: 0 })}>
      ← Launch Lesson 1
    </a>
    <div class="top-actions">
      <button type="button" class="btn-secondary" onclick={() => window.print()}>
        Print 1-Page Lesson Card
      </button>
      <button type="button" class="btn-primary" onclick={enterSmartboardAndLaunch}>
        Enter Smartboard Mode &amp; Start Lesson
      </button>
    </div>
  </div>

  {#if loading}
    <div class="folio-card" role="status" aria-live="polite">
      <p>Loading 40-Minute CBSE Classroom Lesson Card...</p>
    </div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">
      <p>{loadError}</p>
    </div>
  {:else if meta}
    <article class="folio-card printable-sheet lesson-card">
      <header class="card-header">
        <div class="header-meta">
          <span class="brass-badge">40-Minute CBSE Classroom Lesson Card</span>
          <span class="brass-badge">Class {meta.grade} · {meta.chapterNumber}</span>
          <span class="brass-badge">{meta.era}</span>
        </div>
        <h1>{meta.title}</h1>
        <p class="book-line">{meta.book} — {meta.theme}</p>

        <div class="competency-strip">
          <div>
            <strong>NCF-SE Competencies:</strong>
            {#each meta.competencies as comp (comp)}
              <span class="code-chip">{comp}</span>
            {/each}
          </div>
          <div>
            <strong>Big Six Focus:</strong>
            {#each meta.bigSixFocus as tag (tag)}
              <span class="tag-text">{t(`bigSix.${tag}`, undefined, $i18n.dict)}</span>
            {/each}
          </div>
        </div>

        {#if meta.content_advisory?.required}
          <div class="advisory-banner">
            <strong>Classroom Sensitivity Note:</strong> {meta.content_advisory.summary}
          </div>
        {/if}
      </header>

      <div class="timing-banner">
        <div><strong>0–5 min:</strong> Warm-Up Hook &amp; Primary Source Projection</div>
        <div><strong>5–25 min:</strong> Smartboard Chronicle &amp; Map Sequence</div>
        <div><strong>25–35 min:</strong> Source Detective &amp; Corroboration</div>
        <div><strong>35–40 min:</strong> Exit Ticket &amp; CBSE Descriptive Check</div>
      </div>

      <div class="sections-grid">
        {#each parsedGuide as sec (sec.heading)}
          <section class="guide-section">
            <h2>{sec.heading}</h2>
            <ul>
              {#each sec.items as item (item)}
                <li>{item}</li>
              {/each}
            </ul>
          </section>
        {/each}
      </div>

      {#if sampleQuestions.length > 0}
        <section class="descriptive-box">
          <h2>10-Minute CBSE Descriptive &amp; Check-for-Understanding Prompts</h2>
          <ol>
            {#each sampleQuestions as q (q.id)}
              <li>
                <strong>{q.prompt}</strong>
                <span class="answer-key"> — Expected Key: {q.answer}. ({q.explanation})</span>
              </li>
            {/each}
          </ol>
        </section>
      {/if}
    </article>
  {/if}
</div>

<style>
  .teacher-layout {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .top-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
  }

  .top-bar a {
    text-decoration: none;
  }

  .top-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .lesson-card {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .header-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.45rem;
  }

  .card-header h1 {
    margin: 0 0 0.25rem;
    font-size: 1.55rem;
  }

  .book-line {
    margin: 0 0 0.65rem;
    color: var(--ink-secondary);
    font-weight: 600;
  }

  .competency-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem 1.5rem;
    font-size: 0.88rem;
    margin-bottom: 0.6rem;
  }

  .code-chip {
    display: inline-block;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    padding: 0.1rem 0.4rem;
    margin-inline-start: 0.3rem;
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
  }

  .tag-text {
    margin-inline-start: 0.4rem;
    padding: 0.1rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-brass);
    font-size: 0.8rem;
  }

  .timing-banner {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.5rem;
    padding: 0.65rem 0.85rem;
    background-color: var(--bg-folio);
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    font-size: 0.86rem;
  }

  .sections-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1rem;
  }

  .guide-section {
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.75rem 0.9rem;
    background-color: var(--bg-elevated);
  }

  .guide-section h2 {
    font-size: 1.04rem;
    margin-bottom: 0.45rem;
  }

  .guide-section ul {
    margin: 0;
    padding-inline-start: 1.2rem;
    font-size: 0.9rem;
  }

  .guide-section li + li {
    margin-top: 0.35rem;
  }

  .descriptive-box {
    border-top: 2px solid var(--border-manuscript);
    padding-top: 0.85rem;
  }

  .descriptive-box h2 {
    font-size: 1.05rem;
    margin-bottom: 0.45rem;
  }

  .descriptive-box ol {
    margin: 0;
    padding-inline-start: 1.25rem;
    font-size: 0.9rem;
  }

  .descriptive-box li + li {
    margin-top: 0.4rem;
  }

  .answer-key {
    color: var(--ink-secondary);
  }
</style>

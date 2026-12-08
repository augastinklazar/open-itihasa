<script lang="ts">
  import { navigate, routeHref } from '../../app/router';
  import {
    loadChapterMeta,
    loadChapterRetrievalCards,
    loadChapterSources,
    loadChapterTeacherGuide,
  } from '../../core/curriculum/loader';
  import type {
    ChapterMeta,
    GradeLevel,
    PrimarySource,
    RetrievalCard,
  } from '../../core/curriculum/schemas';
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
  let primarySources = $state<PrimarySource[]>([]);
  let loading = $state(true);
  let loadError = $state<string | null>(null);

  function tr(key: string, fallback: string, params?: Record<string, string | number>): string {
    const res = t(key, params, $i18n.dict);
    if (res !== key) return res;
    if (!params) return fallback;
    let out = fallback;
    for (const [k, v] of Object.entries(params)) {
      out = out.replaceAll(`{${k}}`, String(v));
    }
    return out;
  }

  function safeExternalUrl(raw?: string): string | null {
    if (!raw) return null;
    const trimmed = raw.trim();
    return trimmed.startsWith('https://') || trimmed.startsWith('http://') ? trimmed : null;
  }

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
      loadChapterSources(g, s).catch(() => null),
    ])
      .then(([loadedMeta, guideText, retrieval, sourcesData]) => {
        if (cancelled) return;
        meta = loadedMeta;
        guideMarkdown = guideText;
        sampleQuestions = (retrieval?.cards ?? []).slice(0, 3);
        primarySources = sourcesData?.sources ?? [];
        loading = false;
      })
      .catch((err) => {
        if (!cancelled) {
          loadError =
            err instanceof Error
              ? err.message
              : tr('teacher.loadError', 'Unable to load Teacher Card.');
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
        current = { heading: tr('teacher.overviewHeading', 'Lesson Overview'), items: [] };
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
      ← {tr('teacher.launchLesson1', 'Launch Lesson 1')}
    </a>
    <div class="top-actions">
      <button type="button" class="btn-secondary" onclick={() => window.print()}>
        {tr('teacher.printCardBtn', 'Print 1-Page Lesson Card')}
      </button>
      <button type="button" class="btn-primary" onclick={enterSmartboardAndLaunch}>
        {tr('teacher.smartboardLaunchBtn', 'Enter Smartboard Mode & Start Lesson')}
      </button>
    </div>
  </div>

  {#if loading}
    <div class="folio-card" role="status" aria-live="polite">
      <p>{tr('teacher.loading', 'Loading 40-Minute CBSE Classroom Lesson Card…')}</p>
    </div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">
      <p>{loadError}</p>
    </div>
  {:else if meta}
    <article class="folio-card printable-sheet lesson-card reveal-up">
      <header class="card-header">
        <div class="header-meta">
          <span class="brass-badge">{tr('teacher.kitBadge', '40-Minute CBSE Classroom Lesson Card')}</span>
          <span class="brass-badge tabular-num">Class {meta.grade} · {meta.chapterNumber}</span>
          <span class="brass-badge">{meta.era}</span>
          {#if meta.edition_status === 'under_revision'}
            <span class="revision-badge">
              {t('status.under_revision', undefined, $i18n.dict)}
            </span>
          {/if}
        </div>

        <h1>{meta.title}</h1>
        <p class="book-line">{meta.book} — {meta.theme}</p>

        <div class="competency-strip">
          <div>
            <strong>{tr('teacher.competenciesLabel', 'NCF-SE Competencies')}:</strong>
            {#each meta.competencies as comp (comp)}
              <span class="code-chip">{comp}</span>
            {/each}
          </div>
          <div>
            <strong>{tr('teacher.bigSixLabel', 'Big Six Focus')}:</strong>
            {#each meta.bigSixFocus as tag (tag)}
              <span class="tag-text">{t(`bigSix.${tag}`, undefined, $i18n.dict)}</span>
            {/each}
          </div>
        </div>

        {#if meta.edition_status === 'under_revision'}
          <div class="advisory-banner revision-advisory" role="note">
            <strong>{tr('teacher.revisionAdvisoryTitle', 'Class 8 Part 2 Edition Advisory (Under Revision)')}:</strong>
            <span>
              {meta.statusNote ?? t('advisories.underRevisionBanner', undefined, $i18n.dict)}
            </span>
          </div>
        {/if}

        {#if meta.content_advisory?.required}
          <div class="advisory-banner" role="note">
            <strong>{tr('teacher.sensitivityTitle', 'Classroom Sensitivity Note')}:</strong>
            {meta.content_advisory.summary}
          </div>
        {/if}
      </header>

      <div class="timing-banner tabular-num">
        <div><strong>0–5 min:</strong> {tr('teacher.phase1', 'Warm-Up Hook & Primary Source Projection')}</div>
        <div><strong>5–25 min:</strong> {tr('teacher.phase2', 'Smartboard Chronicle & Map Sequence')}</div>
        <div><strong>25–35 min:</strong> {tr('teacher.phase3', 'Source Detective & Corroboration')}</div>
        <div><strong>35–40 min:</strong> {tr('teacher.phase4', 'Exit Ticket & CBSE Descriptive Check')}</div>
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
          <h2>{tr('teacher.descriptiveHeading', '10-Minute CBSE Descriptive & Check-for-Understanding Prompts')}</h2>
          <ol>
            {#each sampleQuestions as q (q.id)}
              <li>
                <strong>{q.prompt}</strong>
                <span class="answer-key"> — {tr('teacher.expectedKey', 'Expected Key')}: {q.answer}. ({q.explanation})</span>
              </li>
            {/each}
          </ol>
        </section>
      {/if}

      {#if (meta.citations && meta.citations.length > 0) || primarySources.some((s) => s.provenance || s.sourceCitation)}
        <section class="citations-box" aria-labelledby="teacher-citations-heading">
          <h2 id="teacher-citations-heading">
            {tr('teacher.citationsHeading', 'Scholarly & Archival Citations')}
          </h2>

          {#if meta.citations && meta.citations.length > 0}
            <ul class="citations-list">
              {#each meta.citations as cit, idx (`${cit.title}-${idx}`)}
                {@const safeUrl = safeExternalUrl(cit.url)}
                <li>
                  <strong>{cit.title}</strong> — {cit.authorOrBody}
                  <span class="cit-meta">({cit.archiveOrPublisher}, {cit.yearOrEdition})</span>
                  {#if safeUrl}
                    <a href={safeUrl} target="_blank" rel="noopener noreferrer" class="cit-link">
                      {cit.url}
                    </a>
                  {/if}
                </li>
              {/each}
            </ul>
          {/if}

          {#if primarySources.length > 0}
            <div class="source-provenance-strip">
              <strong>{tr('teacher.primaryProvenanceHeading', 'Primary Source Provenance')}:</strong>
              <ul class="provenance-list">
                {#each primarySources as src (src.id)}
                  <li>
                    <strong>{src.title}</strong> ({src.dateLabel}):
                    <span>{src.sourceCitation ?? src.provenance}</span>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        </section>
      {/if}
    </article>
  {/if}
</div>

<style>
  .tabular-num {
    font-variant-numeric: tabular-nums;
  }

  .teacher-layout {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-width: 0;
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
    min-width: 0;
  }

  .header-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.45rem;
  }

  .revision-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
    border: 1px solid var(--accent-terracotta);
    background-color: #fdf1eb;
    color: var(--accent-terracotta-ink);
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 700;
  }

  :global([data-theme='high-contrast']) .revision-badge {
    background-color: var(--bg-elevated);
  }

  .card-header h1 {
    margin: 0 0 0.25rem;
    font-size: clamp(1.32rem, 2.2vw, 1.65rem);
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

  .revision-advisory {
    margin-bottom: 0.55rem;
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
    display: inline-block;
    margin-inline-start: 0.4rem;
    margin-top: 0.2rem;
    padding: 0.1rem 0.45rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-brass);
    font-size: 0.8rem;
  }

  .timing-banner {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
    gap: 0.5rem;
    padding: 0.7rem 0.85rem;
    background-color: var(--bg-folio);
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    font-size: 0.86rem;
  }

  .sections-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
    gap: 1rem;
  }

  .guide-section {
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.75rem 0.9rem;
    background-color: var(--bg-elevated);
    min-width: 0;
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

  .descriptive-box,
  .citations-box {
    border-top: 2px solid var(--border-manuscript);
    padding-top: 0.85rem;
  }

  .descriptive-box h2,
  .citations-box h2 {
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

  .citations-list,
  .provenance-list {
    margin: 0.25rem 0 0;
    padding-inline-start: 1.25rem;
    display: grid;
    gap: 0.35rem;
    font-size: 0.88rem;
  }

  .cit-meta {
    color: var(--ink-secondary);
  }

  .cit-link {
    display: inline-block;
    margin-inline-start: 0.35rem;
    font-family: var(--font-mono);
    font-size: 0.76rem;
    overflow-wrap: anywhere;
  }

  .source-provenance-strip {
    margin-top: 0.65rem;
    padding: 0.65rem 0.8rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    font-size: 0.85rem;
  }

  @media print {
    .guide-section,
    .descriptive-box,
    .citations-box,
    .advisory-banner {
      break-inside: avoid;
      page-break-inside: avoid;
    }
  }
</style>

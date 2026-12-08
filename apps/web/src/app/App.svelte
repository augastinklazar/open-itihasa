<script lang="ts">
  import { onDestroy } from 'svelte';
  import { stopSpeech } from '../core/media/audio';
  import { settings } from '../core/settings.svelte';
  import GuidedLearningPath from '../features/home/GuidedLearningPath.svelte';
  import AccessibilityDrawer from '../features/settings/AccessibilityDrawer.svelte';
  import OfflineManager from '../features/settings/OfflineManager.svelte';
  import ProfileModal from '../features/settings/ProfileModal.svelte';
  import MobileBottomBar from './layout/MobileBottomBar.svelte';
  import Navbar from './layout/Navbar.svelte';
  import { route } from './router';

  let showAccessibility = $state(false);
  let showProfile = $state(false);
  let showOffline = $state(false);

  $effect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.smartboard = String(settings.smartboardMode);
    root.dataset.fontSize = settings.fontSize;
    root.dataset.reducedMotion = String(settings.reducedMotion);
    root.dataset.learningMode = settings.learningMode;
    root.dataset.lens = settings.learningMode;
  });

  $effect(() => {
    void $route.name;
    stopSpeech();
  });

  onDestroy(() => {
    stopSpeech();
  });

  const isLessonFocus = $derived($route.name === 'lesson' || $route.name === 'chapter');
</script>

<a class="skip-link" href="#main-content">Skip to main content</a>

<Navbar
  onOpenAccessibility={() => {
    showAccessibility = true;
  }}
  onOpenProfile={() => {
    showProfile = true;
  }}
  onOpenOffline={() => {
    showOffline = true;
  }}
/>

<main id="main-content" class:has-bottom-nav={!isLessonFocus} tabindex="-1">
  {#key $route.name}
    <div class="route-stage">
      {#if $route.name === 'home'}
        <GuidedLearningPath />
      {:else if $route.name === 'lesson' || $route.name === 'chapter'}
        {#await import('../textbook/LessonReader.svelte')}
          <div class="container-lab">
            <div class="folio-card" role="status" aria-live="polite">
              <p>Opening Living History Textbook lesson...</p>
            </div>
          </div>
        {:then mod}
          {@const LessonReader = mod.default}
          <LessonReader
            grade={$route.grade}
            slug={$route.slug}
            lessonIndex={$route.name === 'lesson' ? $route.lessonIndex : 0}
          />
        {:catch err}
          <div class="container-lab">
            <div class="advisory-banner" role="alert">
              <h2>Unable to load lesson</h2>
              <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
            </div>
          </div>
        {/await}
      {:else if $route.name === 'board-map'}
        {#await import('../features/teacher/BoardMapTrainer.svelte')}
          <div class="container-lab">
            <div class="folio-card" role="status" aria-live="polite">
              <p>Loading CBSE Class 10 Board Map Trainer...</p>
            </div>
          </div>
        {:then mod}
          {@const BoardMapTrainer = mod.default}
          <BoardMapTrainer />
        {:catch err}
          <div class="container-lab">
            <div class="advisory-banner" role="alert">
              <h2>Unable to load Board Map Trainer</h2>
              <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
            </div>
          </div>
        {/await}
      {:else if $route.name === 'daily'}
        {#await import('../features/daily/DailyMystery.svelte')}
          <div class="container-lab">
            <div class="folio-card" role="status" aria-live="polite">
              <p>Loading Itihasa Daily Mystery...</p>
            </div>
          </div>
        {:then mod}
          {@const DailyMystery = mod.default}
          <DailyMystery />
        {:catch err}
          <div class="container-lab">
            <div class="advisory-banner" role="alert">
              <h2>Unable to load Daily Mystery</h2>
              <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
            </div>
          </div>
        {/await}
      {:else if $route.name === 'museum'}
        {#await import('../features/sangrahalaya/Sangrahalaya.svelte')}
          <div class="container-lab">
            <div class="folio-card" role="status" aria-live="polite">
              <p>Opening Living Sangrahalaya vault...</p>
            </div>
          </div>
        {:then mod}
          {@const Sangrahalaya = mod.default}
          <Sangrahalaya />
        {:catch err}
          <div class="container-lab">
            <div class="advisory-banner" role="alert">
              <h2>Unable to load Sangrahalaya</h2>
              <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
            </div>
          </div>
        {/await}
      {:else if $route.name === 'journal'}
        {#await import('../features/journal/FieldJournal.svelte')}
          <div class="container-lab">
            <div class="folio-card" role="status" aria-live="polite">
              <p>Opening Field Journal...</p>
            </div>
          </div>
        {:then mod}
          {@const FieldJournal = mod.default}
          <FieldJournal />
        {:catch err}
          <div class="container-lab">
            <div class="advisory-banner" role="alert">
              <h2>Unable to load Field Journal</h2>
              <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
            </div>
          </div>
        {/await}
      {:else if $route.name === 'teacher'}
        {#await import('../features/teacher/TeacherCard.svelte')}
          <div class="container-lab">
            <div class="folio-card" role="status" aria-live="polite">
              <p>Preparing 40-Minute Teacher Kit...</p>
            </div>
          </div>
        {:then mod}
          {@const TeacherCard = mod.default}
          <TeacherCard grade={$route.grade} slug={$route.slug} />
        {:catch err}
          <div class="container-lab">
            <div class="advisory-banner" role="alert">
              <h2>Unable to load Teacher Kit</h2>
              <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
            </div>
          </div>
        {/await}
      {/if}
    </div>
  {/key}
</main>

{#if !isLessonFocus}
  <footer class="site-footer no-print">
    <div class="container-lab footer-inner">
      <p class="footer-legal">
        Independent open-source educational companion unaffiliated with NCERT or CBSE. CC BY-SA 4.0 / CC0 1.0 / MIT. Zero PII collected.
      </p>
    </div>
  </footer>

  <MobileBottomBar />
{/if}

<AccessibilityDrawer
  open={showAccessibility}
  onClose={() => {
    showAccessibility = false;
  }}
/>

<ProfileModal
  open={showProfile}
  onClose={() => {
    showProfile = false;
  }}
/>

<OfflineManager
  open={showOffline}
  onClose={() => {
    showOffline = false;
  }}
/>

<style>
  .skip-link {
    position: absolute;
    inset-inline-start: 0.75rem;
    top: -120px;
    z-index: 1000;
    background: var(--brand-indigo);
    color: #ffffff;
    padding: 0.65rem 1rem;
    border-radius: var(--radius-sm);
    font-weight: 700;
    text-decoration: none;
  }

  .skip-link:focus {
    top: 0.75rem;
  }

  :global([data-theme='high-contrast']) .skip-link {
    color: #0b0f14;
  }

  main:focus {
    outline: none;
  }

  .route-stage {
    animation: appRouteEnter 280ms var(--ease-spring-spatial) both;
  }

  @keyframes appRouteEnter {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .route-stage {
      animation: none;
    }
  }

  :global([data-reduced-motion='true']) .route-stage {
    animation: none;
  }

  .site-footer {
    margin-top: 2.5rem;
    border-top: 2px solid var(--border-manuscript);
    background-color: var(--bg-folio);
  }

  .footer-inner {
    padding-block: 1.15rem;
  }

  .footer-legal {
    margin: 0;
    font-size: 0.84rem;
    color: var(--ink-muted);
  }
</style>

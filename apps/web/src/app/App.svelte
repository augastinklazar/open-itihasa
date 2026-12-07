<script lang="ts">
  import { onDestroy } from 'svelte';
  import { stopSpeech } from '../core/media/audio';
  import { settings } from '../core/settings.svelte';
  import WindingPath from '../features/path/WindingPath.svelte';
  import AccessibilityDrawer from '../features/settings/AccessibilityDrawer.svelte';
  import OfflineManager from '../features/settings/OfflineManager.svelte';
  import ProfileModal from '../features/settings/ProfileModal.svelte';
  import BottomTabBar from './layouts/BottomTabBar.svelte';
  import Navbar from './layouts/Navbar.svelte';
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
    root.dataset.lens = settings.lensMode;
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
  {#if $route.name === 'home'}
    <WindingPath />
  {:else if $route.name === 'lesson'}
    {#await import('../features/lesson/LessonRunner.svelte')}
      <div class="container-lab">
        <div class="folio-card" role="status" aria-live="polite">
          <p>Preparing interactive chronicle node...</p>
        </div>
      </div>
    {:then mod}
      {@const LessonRunner = mod.default}
      <LessonRunner grade={$route.grade} slug={$route.slug} nodeIndex={$route.nodeIndex} />
    {:catch err}
      <div class="container-lab">
        <div class="advisory-banner" role="alert">
          <h2>Unable to load lesson runner</h2>
          <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
        </div>
      </div>
    {/await}
  {:else if $route.name === 'chapter'}
    {#await import('../features/lesson/LessonRunner.svelte')}
      <div class="container-lab">
        <div class="folio-card" role="status" aria-live="polite">
          <p>Opening unit starting node...</p>
        </div>
      </div>
    {:then mod}
      {@const LessonRunner = mod.default}
      <LessonRunner grade={$route.grade} slug={$route.slug} nodeIndex={0} />
    {:catch err}
      <div class="container-lab">
        <div class="advisory-banner" role="alert">
          <h2>Unable to load unit</h2>
          <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
        </div>
      </div>
    {/await}
  {:else if $route.name === 'board-map'}
    {#await import('../features/teacher/BoardMapDrill.svelte')}
      <div class="container-lab">
        <div class="folio-card" role="status" aria-live="polite">
          <p>Loading CBSE Class 10 Board Map Drill...</p>
        </div>
      </div>
    {:then mod}
      {@const BoardMapDrill = mod.default}
      <BoardMapDrill />
    {:catch err}
      <div class="container-lab">
        <div class="advisory-banner" role="alert">
          <h2>Unable to load Board Map Drill</h2>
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
</main>

{#if !isLessonFocus}
  <footer class="site-footer no-print">
    <div class="container-lab footer-inner">
      <p class="footer-legal">
        Independent open-source educational companion unaffiliated with NCERT or CBSE. CC BY-SA 4.0 / CC0 1.0 / MIT. Zero PII collected.
      </p>
    </div>
  </footer>

  <BottomTabBar />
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

  main:focus {
    outline: none;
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
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--ink-secondary);
    text-align: center;
  }
</style>

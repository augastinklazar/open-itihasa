<script lang="ts">
  import { onDestroy } from 'svelte';
  import { route } from './lib/router';
  import { settings } from './lib/settings.svelte';
  import { stopSpeech } from './lib/audio';
  import Navbar from './components/Navbar.svelte';
  import SyllabusHub from './components/SyllabusHub.svelte';
  import AccessibilityDrawer from './components/AccessibilityDrawer.svelte';
  import ProfileModal from './components/ProfileModal.svelte';
  import OfflineManager from './components/OfflineManager.svelte';

  let showAccessibility = $state(false);
  let showProfile = $state(false);
  let showOffline = $state(false);

  $effect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.smartboard = String(settings.smartboardMode);
    root.dataset.fontSize = settings.fontSize;
    root.dataset.reducedMotion = String(settings.reducedMotion);
  });

  $effect(() => {
    // Stop active speech synthesis on route change for clean navigation.
    void $route.name;
    stopSpeech();
  });

  onDestroy(() => {
    stopSpeech();
  });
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

<main id="main-content" tabindex="-1">
  {#if $route.name === 'home'}
    <SyllabusHub />
  {:else if $route.name === 'chapter'}
    {#await import('./components/ChapterView.svelte')}
      <div class="container-lab">
        <div class="folio-card" role="status" aria-live="polite">
          <p>Opening chapter cartridge...</p>
        </div>
      </div>
    {:then mod}
      {@const ChapterView = mod.default}
      <ChapterView grade={$route.grade} slug={$route.slug} />
    {:catch err}
      <div class="container-lab">
        <div class="advisory-banner" role="alert">
          <h2>Unable to load chapter view</h2>
          <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
        </div>
      </div>
    {/await}
  {:else if $route.name === 'board-map'}
    {#await import('./components/BoardMapTrainer.svelte')}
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
    {#await import('./engines/ItihasaDaily.svelte')}
      <div class="container-lab">
        <div class="folio-card" role="status" aria-live="polite">
          <p>Loading Itihasa Daily...</p>
        </div>
      </div>
    {:then mod}
      {@const ItihasaDaily = mod.default}
      <ItihasaDaily />
    {:catch err}
      <div class="container-lab">
        <div class="advisory-banner" role="alert">
          <h2>Unable to load Itihasa Daily</h2>
          <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
        </div>
      </div>
    {/await}
  {:else if $route.name === 'museum'}
    {#await import('./components/Sangrahalaya.svelte')}
      <div class="container-lab">
        <div class="folio-card" role="status" aria-live="polite">
          <p>Opening Sangrahalaya vault...</p>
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
    {#await import('./components/FieldJournal.svelte')}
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
    {#await import('./components/TeacherCard.svelte')}
      <div class="container-lab">
        <div class="folio-card" role="status" aria-live="polite">
          <p>Preparing 40-Minute Teacher Card...</p>
        </div>
      </div>
    {:then mod}
      {@const TeacherCard = mod.default}
      <TeacherCard grade={$route.grade} slug={$route.slug} />
    {:catch err}
      <div class="container-lab">
        <div class="advisory-banner" role="alert">
          <h2>Unable to load Teacher Card</h2>
          <p>{err instanceof Error ? err.message : 'Unknown loading error.'}</p>
        </div>
      </div>
    {/await}
  {/if}
</main>

<footer class="site-footer no-print">
  <div class="container-lab footer-inner">
    <p class="footer-legal">
      Independent open-source educational companion unaffiliated with NCERT or CBSE. CC BY-SA 4.0 / CC0 1.0 / MIT. Zero PII collected.
    </p>
  </div>
</footer>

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
    margin-top: 3rem;
    border-top: 2px solid var(--border-manuscript);
    background-color: var(--bg-folio);
  }

  .footer-inner {
    padding-block: 1.25rem;
  }

  .footer-legal {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--ink-secondary);
    text-align: center;
  }
</style>

<script lang="ts">
  import { db } from '../lib/db';
  import { i18n, t } from '../lib/i18n';
  import { getBaseUrl } from '../lib/contentLoader';
  import { route, routeHref } from '../lib/router';
  import { settings } from '../lib/settings.svelte';
  import type { Profile } from '../lib/types';

  interface Props {
    onOpenAccessibility: () => void;
    onOpenProfile: () => void;
    onOpenOffline: () => void;
  }

  let { onOpenAccessibility, onOpenProfile, onOpenOffline }: Props = $props();

  let activeProfile = $state<Profile | null>(null);
  let menuOpen = $state(false);

  $effect(() => {
    const profileId = settings.activeProfileId;
    let cancelled = false;
    void db.profiles.get(profileId).then((found) => {
      if (!cancelled) {
        activeProfile = found ?? null;
      }
    });
    return () => {
      cancelled = true;
    };
  });

  const adminHref = $derived(`${getBaseUrl()}admin/`);

  const navItems = $derived([
    {
      id: 'home' as const,
      href: routeHref({ name: 'home' }),
      label: t('nav.home', undefined, $i18n.dict),
    },
    {
      id: 'board-map' as const,
      href: routeHref({ name: 'board-map' }),
      label: t('nav.boardMap', undefined, $i18n.dict),
    },
    {
      id: 'daily' as const,
      href: routeHref({ name: 'daily' }),
      label: t('nav.daily', undefined, $i18n.dict),
    },
    {
      id: 'museum' as const,
      href: routeHref({ name: 'museum' }),
      label: `Sangrahalaya · ${t('nav.museum', undefined, $i18n.dict)}`,
    },
    {
      id: 'journal' as const,
      href: routeHref({ name: 'journal' }),
      label: t('nav.journal', undefined, $i18n.dict),
    },
  ]);

  function toggleSmartboard() {
    settings.setSmartboardMode(!settings.smartboardMode);
  }
</script>

<header class="masthead no-print">
  <div class="container-lab masthead-inner">
    <div class="masthead-top">
      <a href={routeHref({ name: 'home' })} class="brand-link" aria-label="Open Itihasa Home">
        <span class="brand-emblem" aria-hidden="true">❖</span>
        <span class="brand-stack">
          <span class="brand-title">OPEN ITIHASA • इतिहास प्रयोगशाला</span>
          <span class="brand-sub">{t('app.subtitle', undefined, $i18n.dict)}</span>
        </span>
      </a>

      <button
        type="button"
        class="btn-secondary mobile-menu-btn"
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onclick={() => {
          menuOpen = !menuOpen;
        }}
      >
        {menuOpen ? 'Close Menu' : 'Menu'}
      </button>
    </div>

    <div id="primary-navigation" class="nav-band" class:open={menuOpen}>
      <nav aria-label="Primary Navigation" class="primary-nav">
        {#each navItems as item (item.id)}
          <a
            href={item.href}
            class="nav-link"
            class:active={$route.name === item.id}
            aria-current={$route.name === item.id ? 'page' : undefined}
            onclick={() => {
              menuOpen = false;
            }}
          >
            {item.label}
          </a>
        {/each}
      </nav>

      <div class="nav-controls">
        <button
          type="button"
          class="control-chip profile-chip"
          onclick={onOpenProfile}
          title={t('actions.switchProfile', undefined, $i18n.dict)}
        >
          <span
            class="avatar-dot"
            style:background-color={activeProfile?.avatarColor ?? '#1B365D'}
            aria-hidden="true"
          ></span>
          <span>{activeProfile?.name ?? 'Learner 1'}</span>
        </button>

        <button
          type="button"
          class="control-chip"
          class:active-toggle={settings.smartboardMode}
          aria-pressed={settings.smartboardMode}
          onclick={toggleSmartboard}
          title="Toggle Smartboard Classroom Mode"
        >
          <span aria-hidden="true">▣</span>
          <span>{t('accessibility.smartboard', undefined, $i18n.dict)}</span>
        </button>

        <button
          type="button"
          class="control-chip"
          onclick={onOpenAccessibility}
          aria-haspopup="dialog"
        >
          <span aria-hidden="true">Aa</span>
          <span>A11y / {settings.language.toUpperCase()}</span>
        </button>

        <button
          type="button"
          class="control-chip"
          onclick={onOpenOffline}
          aria-haspopup="dialog"
        >
          <span aria-hidden="true">↓</span>
          <span>Offline Packs</span>
        </button>

        <a
          href={adminHref}
          class="control-chip cms-link"
          title="Open Sveltia CMS Content Editor"
        >
          CMS (/admin/)
        </a>
      </div>
    </div>
  </div>
</header>

<style>
  .masthead {
    background-color: var(--bg-folio);
    border-bottom: 2px solid var(--border-brass);
    box-shadow: var(--shadow-folio);
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .masthead-inner {
    padding-block: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .masthead-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .brand-link {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    text-decoration: none;
    color: var(--ink-primary);
  }

  .brand-emblem {
    display: inline-grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    border-radius: 50%;
    border: 2px solid var(--border-brass);
    background-color: var(--brand-indigo);
    color: #fffdf8;
    font-size: 1.1rem;
    flex-shrink: 0;
  }

  .brand-stack {
    display: flex;
    flex-direction: column;
  }

  .brand-title {
    font-family: var(--font-serif);
    font-weight: 700;
    font-size: 1.05rem;
    letter-spacing: 0.03em;
    color: var(--ink-primary);
  }

  .brand-sub {
    font-size: 0.78rem;
    color: var(--ink-muted);
    font-weight: 600;
  }

  .mobile-menu-btn {
    display: none;
  }

  .nav-band {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .primary-nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }

  .nav-link {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch-target);
    padding-inline: 0.75rem;
    border-radius: var(--radius-sm);
    text-decoration: none;
    font-weight: 600;
    font-size: 0.92rem;
    color: var(--ink-secondary);
    border: 1px solid transparent;
    transition: background-color var(--transition-fast), border-color var(--transition-fast);
  }

  .nav-link:hover {
    background-color: var(--bg-card);
    border-color: var(--border-manuscript);
    color: var(--ink-primary);
  }

  .nav-link.active {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme="high-contrast"]) .nav-link.active {
    color: #0b0f14;
  }

  .nav-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .control-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: var(--touch-target);
    padding-inline: 0.7rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-card);
    color: var(--ink-primary);
    font-size: 0.84rem;
    font-weight: 600;
    cursor: pointer;
    text-decoration: none;
  }

  .control-chip:hover {
    border-color: var(--accent-terracotta);
  }

  .control-chip.active-toggle {
    background-color: var(--accent-terracotta);
    color: #ffffff;
    border-color: var(--accent-terracotta-ink);
  }

  .avatar-dot {
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    border: 1px solid var(--border-manuscript);
    flex-shrink: 0;
  }

  @media (max-width: 900px) {
    .mobile-menu-btn {
      display: inline-flex;
    }

    .nav-band {
      display: none;
      flex-direction: column;
      align-items: stretch;
      padding-top: 0.5rem;
      border-top: 1px solid var(--border-manuscript);
    }

    .nav-band.open {
      display: flex;
    }

    .primary-nav,
    .nav-controls {
      width: 100%;
    }
  }
</style>

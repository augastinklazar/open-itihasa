<script lang="ts">
  import { getBaseUrl } from '../../core/curriculum/loader';
  import type { Profile, ProfileStats } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';
  import { db, getProfileStats } from '../../core/storage/db';
  import { route, routeHref } from '../router';
  import ModeToggle from './ModeToggle.svelte';

  interface Props {
    onOpenAccessibility: () => void;
    onOpenProfile: () => void;
    onOpenOffline: () => void;
  }

  let { onOpenAccessibility, onOpenProfile, onOpenOffline }: Props = $props();

  let activeProfile = $state<Profile | null>(null);
  let stats = $state<ProfileStats | null>(null);
  let studioOpen = $state(false);
  let refreshTick = $state(0);

  let studioWrapEl = $state<HTMLDivElement | null>(null);
  let studioTriggerEl = $state<HTMLButtonElement | null>(null);

  $effect(() => {
    if (typeof window === 'undefined') return;
    const handler = () => {
      refreshTick += 1;
    };
    window.addEventListener('oi-stats-updated', handler);
    return () => {
      window.removeEventListener('oi-stats-updated', handler);
    };
  });

  $effect(() => {
    const profileId = settings.activeProfileId;
    void $route.name;
    void refreshTick;
    let cancelled = false;
    void Promise.all([db.profiles.get(profileId), getProfileStats(profileId)]).then(
      ([found, loadedStats]) => {
        if (!cancelled) {
          activeProfile = found ?? null;
          stats = loadedStats;
        }
      },
    );
    return () => {
      cancelled = true;
    };
  });

  $effect(() => {
    if (!studioOpen || typeof window === 'undefined') return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (target && studioWrapEl && !studioWrapEl.contains(target)) {
        studioOpen = false;
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        studioOpen = false;
        studioTriggerEl?.focus();
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  });

  const adminHref = $derived(`${getBaseUrl()}admin/`);

  const navItems = $derived.by(() => {
    const isEn = settings.language === 'en';
    return [
      {
        id: 'home' as const,
        href: routeHref({ name: 'home' }),
        label: isEn ? 'Textbook' : t('nav.home', undefined, $i18n.dict),
      },
      {
        id: 'board-map' as const,
        href: routeHref({ name: 'board-map' }),
        label: isEn ? 'Board Map' : t('nav.boardMap', undefined, $i18n.dict),
      },
      {
        id: 'daily' as const,
        href: routeHref({ name: 'daily' }),
        label: isEn ? 'Daily' : t('nav.daily', undefined, $i18n.dict),
      },
      {
        id: 'museum' as const,
        href: routeHref({ name: 'museum' }),
        label: isEn ? 'Museum' : t('nav.museum', undefined, $i18n.dict),
      },
      {
        id: 'journal' as const,
        href: routeHref({ name: 'journal' }),
        label: isEn ? 'Journal' : t('nav.journal', undefined, $i18n.dict),
      },
    ];
  });

  function toggleSmartboard() {
    settings.setSmartboardMode(!settings.smartboardMode);
    playChime('tap');
  }

  function closeStudio() {
    studioOpen = false;
  }
</script>

<header class="masthead glass-header no-print">
  <div class="container-lab masthead-bar">
    <a href={routeHref({ name: 'home' })} class="brand-link">
      <span class="brand-emblem" aria-hidden="true">❖</span>
      <span class="brand-stack">
        <span class="brand-title">OPEN ITIHASA</span>
        <span class="brand-sub">Living History Lab</span>
      </span>
    </a>

    <nav aria-label="Primary Navigation" class="primary-nav">
      {#each navItems as item (item.id)}
        <a
          href={item.href}
          class="nav-link"
          class:active={$route.name === item.id}
          aria-current={$route.name === item.id ? 'page' : undefined}
        >
          {item.label}
        </a>
      {/each}
    </nav>

    <div class="masthead-actions nav-controls">
      <div class="mode-wrap">
        <ModeToggle />
      </div>

      <span
        class="stat-chip"
        role="group"
        aria-label={`${stats?.xp ?? 0} total XP and ${stats?.streakDays ?? 0} day streak`}
      >
        <span class="stat-xp" aria-hidden="true">★</span>
        <span>{stats?.xp ?? 0} XP</span>
        <span class="stat-sep" aria-hidden="true">·</span>
        <span class="stat-streak">{stats?.streakDays ?? 0}d</span>
      </span>

      <div class="studio-anchor" bind:this={studioWrapEl}>
        <button
          bind:this={studioTriggerEl}
          type="button"
          class="studio-trigger"
          class:is-open={studioOpen}
          aria-expanded={studioOpen}
          aria-haspopup="menu"
          aria-controls="studio-popover"
          onclick={() => {
            studioOpen = !studioOpen;
          }}
        >
          <span>Studio</span>
          <span class="studio-icon" aria-hidden="true">{studioOpen ? '✕' : '☰'}</span>
        </button>

        {#if studioOpen}
          <div id="studio-popover" class="studio-popover" role="menu" aria-label="Studio settings and tools">
            <div class="popover-meta">
              <span class="eyebrow-tag">Studio Controls</span>
              <span class="popover-stat-line">
                {stats?.xp ?? 0} XP · {stats?.streakDays ?? 0}d streak
              </span>
            </div>

            <div class="popover-mode-mobile">
              <ModeToggle />
            </div>

            <button
              type="button"
              role="menuitem"
              class="popover-item"
              onclick={() => {
                closeStudio();
                onOpenProfile();
              }}
            >
              <span class="item-lead">
                <span
                  class="avatar-dot"
                  style:background-color={activeProfile?.avatarColor ?? '#162D50'}
                  aria-hidden="true"
                ></span>
                <span>Switch Profile</span>
              </span>
              <span class="item-meta">{activeProfile?.name ?? 'Learner 1'}</span>
            </button>

            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={settings.smartboardMode}
              class="popover-item"
              class:is-active={settings.smartboardMode}
              onclick={toggleSmartboard}
            >
              <span class="item-lead">
                <span class="item-glyph" aria-hidden="true">▣</span>
                <span>Smartboard Mode</span>
              </span>
              <span class="item-badge">{settings.smartboardMode ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              class="popover-item"
              onclick={() => {
                closeStudio();
                onOpenAccessibility();
              }}
            >
              <span class="item-lead">
                <span class="item-glyph" aria-hidden="true">Aa</span>
                <span>Language &amp; A11y</span>
              </span>
              <span class="item-meta">{settings.language.toUpperCase()} · EN/HI/UR…</span>
            </button>

            <button
              type="button"
              role="menuitem"
              class="popover-item"
              onclick={() => {
                closeStudio();
                onOpenOffline();
              }}
            >
              <span class="item-lead">
                <span class="item-glyph" aria-hidden="true">↓</span>
                <span>Offline Grade Packs</span>
              </span>
              <span class="item-meta">PWA</span>
            </button>

            <div class="popover-divider" role="separator"></div>

            <a
              href={adminHref}
              role="menuitem"
              class="popover-item popover-link"
              onclick={closeStudio}
            >
              <span class="item-lead">
                <span class="item-glyph" aria-hidden="true">✎</span>
                <span>Contributor CMS</span>
              </span>
              <span class="item-meta">/admin/ ↗</span>
            </a>
          </div>
        {/if}
      </div>
    </div>
  </div>
</header>

<style>
  .masthead {
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .masthead-bar {
    min-height: 64px;
    padding-block: 0.45rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .brand-link {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    text-decoration: none;
    color: var(--ink-primary);
    flex-shrink: 0;
    border-radius: var(--radius-sm);
  }

  .brand-emblem {
    display: inline-grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    border: 1.5px solid var(--border-brass);
    background-color: var(--brand-indigo);
    color: #fffdf8;
    font-size: 0.95rem;
    flex-shrink: 0;
  }

  :global([data-theme='high-contrast']) .brand-emblem {
    color: #0b0f14;
  }

  .brand-stack {
    display: flex;
    flex-direction: column;
    line-height: 1.1;
  }

  .brand-title {
    font-family: var(--font-serif);
    font-weight: 700;
    font-size: 0.98rem;
    letter-spacing: 0.04em;
    color: var(--ink-primary);
    white-space: nowrap;
  }

  .brand-sub {
    font-family: var(--font-mono);
    font-size: 0.66rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink-muted);
    white-space: nowrap;
  }

  .primary-nav {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .nav-link {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-height: 38px;
    padding-inline: 0.65rem;
    border-radius: var(--radius-sm);
    text-decoration: none;
    font-weight: 600;
    font-size: 0.87rem;
    color: var(--ink-secondary);
    white-space: nowrap;
    transition: color var(--transition-fast), background-color var(--transition-fast);
  }

  .nav-link::after {
    content: '';
    position: absolute;
    inset-inline: 0.65rem;
    bottom: 2px;
    height: 2px;
    border-radius: 999px;
    background-color: var(--accent-terracotta);
    transform: scaleX(0);
    transform-origin: center;
    transition: transform 280ms var(--ease-spring-spatial);
  }

  .nav-link:hover {
    color: var(--ink-primary);
    background-color: rgba(22, 45, 80, 0.05);
  }

  .nav-link.active {
    color: var(--brand-indigo);
    font-weight: 700;
  }

  .nav-link.active::after {
    transform: scaleX(1);
  }

  .masthead-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-shrink: 0;
  }

  .stat-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    min-height: 36px;
    padding-inline: 0.65rem;
    border-radius: 999px;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-card);
    color: var(--ink-primary);
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.76rem;
    font-weight: 500;
    white-space: nowrap;
  }

  .stat-xp {
    color: var(--accent-brass-ink);
  }

  .stat-sep {
    color: var(--ink-muted);
  }

  .stat-streak {
    color: var(--accent-terracotta-ink);
    font-weight: 600;
  }

  .studio-anchor {
    position: relative;
  }

  .studio-trigger {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    min-height: 38px;
    padding: 0.35rem 0.85rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    background-color: var(--bg-card);
    color: var(--ink-primary);
    font-family: var(--font-sans);
    font-size: 0.84rem;
    font-weight: 700;
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
    transition: background-color var(--transition-fast), border-color var(--transition-fast),
      transform 220ms var(--ease-spring-spatial);
  }

  .studio-trigger:hover,
  .studio-trigger.is-open {
    border-color: var(--brand-indigo);
    background-color: var(--bg-folio);
  }

  .studio-trigger:active {
    transform: scale(0.97);
  }

  .studio-icon {
    font-size: 0.85rem;
    line-height: 1;
    color: var(--brand-indigo);
  }

  .studio-popover {
    position: absolute;
    inset-inline-end: 0;
    top: calc(100% + 0.5rem);
    width: min(304px, calc(100vw - 2rem));
    padding: 0.6rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-elevated);
    box-shadow: var(--shadow-popover);
    z-index: 80;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    transform-origin: top right;
    animation: studioPopoverIn 220ms var(--ease-spring-spatial) both;
  }

  :global([dir='rtl']) .studio-popover {
    transform-origin: top left;
  }

  @keyframes studioPopoverIn {
    from {
      opacity: 0;
      transform: scale(0.95) translateY(-4px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  .popover-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.25rem 0.45rem 0.45rem;
    border-bottom: 1px solid var(--border-manuscript);
    margin-bottom: 0.15rem;
  }

  .popover-stat-line {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    color: var(--ink-muted);
  }

  .popover-mode-mobile {
    display: none;
    padding: 0.25rem 0.45rem 0.4rem;
    border-bottom: 1px solid var(--border-manuscript);
  }

  .popover-item {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    min-height: 40px;
    padding: 0.42rem 0.6rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--ink-primary);
    font-family: var(--font-sans);
    font-size: 0.86rem;
    font-weight: 600;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    transition: background-color var(--transition-fast), border-color var(--transition-fast),
      transform 120ms var(--ease-out-quint);
  }

  .popover-item:hover {
    background-color: var(--bg-folio);
    border-color: var(--border-manuscript);
    color: var(--ink-primary);
  }

  .popover-item:active {
    transform: scale(0.98);
  }

  .popover-item.is-active {
    background-color: rgba(184, 67, 34, 0.1);
    border-color: var(--accent-terracotta);
  }

  .item-lead {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }

  .item-glyph {
    display: inline-grid;
    place-items: center;
    width: 1.25rem;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    color: var(--brand-indigo);
    flex-shrink: 0;
  }

  .item-meta {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    color: var(--ink-muted);
    flex-shrink: 0;
  }

  .item-badge {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 600;
    padding: 0.12rem 0.45rem;
    border-radius: 999px;
    background-color: var(--bg-folio);
    border: 1px solid var(--border-brass);
    color: var(--ink-primary);
  }

  .popover-item.is-active .item-badge {
    background-color: var(--accent-terracotta);
    border-color: var(--accent-terracotta-ink);
    color: #ffffff;
  }

  .popover-divider {
    height: 1px;
    background-color: var(--border-manuscript);
    margin-block: 0.15rem;
  }

  .avatar-dot {
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    border: 1px solid var(--border-manuscript);
    flex-shrink: 0;
  }

  @media (max-width: 1080px) {
    .brand-sub {
      display: none;
    }
  }

  @media (max-width: 960px) {
    .stat-chip {
      display: none;
    }
  }

  @media (max-width: 768px) {
    .primary-nav {
      display: none;
    }
  }

  @media (max-width: 440px) {
    .mode-wrap {
      display: none;
    }

    .popover-mode-mobile {
      display: flex;
      justify-content: center;
    }
  }
</style>

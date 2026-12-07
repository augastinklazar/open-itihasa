<script lang="ts">
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';
  import { route, routeHref } from '../router';

  const tabs = $derived.by(() => {
    const isEn = settings.language === 'en';
    return [
      {
        id: 'home' as const,
        href: routeHref({ name: 'home' }),
        label: isEn ? 'Home' : t('bottomNav.path', undefined, $i18n.dict),
        icon: '📖',
      },
      {
        id: 'board-map' as const,
        href: routeHref({ name: 'board-map' }),
        label: isEn ? 'Map' : t('bottomNav.map', undefined, $i18n.dict),
        icon: '🗺',
      },
      {
        id: 'daily' as const,
        href: routeHref({ name: 'daily' }),
        label: isEn ? 'Daily' : t('bottomNav.daily', undefined, $i18n.dict),
        icon: '⏳',
      },
      {
        id: 'museum' as const,
        href: routeHref({ name: 'museum' }),
        label: isEn ? 'Museum' : t('bottomNav.museum', undefined, $i18n.dict),
        icon: '🏺',
      },
      {
        id: 'journal' as const,
        href: routeHref({ name: 'journal' }),
        label: isEn ? 'Journal' : t('bottomNav.journal', undefined, $i18n.dict),
        icon: '📓',
      },
    ];
  });
</script>

<nav class="oi-bottom-nav no-print" aria-label="Mobile Navigation">
  {#each tabs as tab (tab.id)}
    <a
      href={tab.href}
      class="tab-link"
      class:active={$route.name === tab.id}
      aria-current={$route.name === tab.id ? 'page' : undefined}
    >
      <span class="tab-icon" aria-hidden="true">{tab.icon}</span>
      <span class="tab-label">{tab.label}</span>
    </a>
  {/each}
</nav>

<style>
  .oi-bottom-nav {
    position: fixed;
    inset-inline: 0;
    bottom: 0;
    z-index: 45;
    height: var(--bottom-nav-height);
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    background-color: var(--bg-card);
    border-top: 2px solid var(--border-manuscript);
    padding-bottom: env(safe-area-inset-bottom, 0px);
    box-shadow: 0 -4px 14px rgba(18, 37, 66, 0.08);
  }

  @media (min-width: 769px) {
    .oi-bottom-nav {
      display: none;
    }
  }

  .tab-link {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.15rem;
    text-decoration: none;
    color: var(--ink-secondary);
    font-size: 0.74rem;
    font-weight: 700;
    min-height: var(--touch-target);
    border-top: 3px solid transparent;
  }

  .tab-link.active {
    color: var(--brand-indigo);
    border-top-color: var(--accent-terracotta);
    background-color: var(--bg-folio);
  }

  .tab-icon {
    font-size: 1.05rem;
    line-height: 1;
  }

  .tab-label {
    line-height: 1.1;
  }
</style>

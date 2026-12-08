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
        label: isEn ? 'Textbook' : t('bottomNav.path', undefined, $i18n.dict),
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
    background-color: rgba(250, 246, 237, 0.9);
    -webkit-backdrop-filter: blur(14px) saturate(1.18);
    backdrop-filter: blur(14px) saturate(1.18);
    border-top: 1px solid var(--border-manuscript);
    padding-bottom: env(safe-area-inset-bottom, 0px);
    box-shadow: 0 -4px 18px rgba(15, 32, 58, 0.08);
  }

  :global([data-theme='high-contrast']) .oi-bottom-nav {
    background-color: var(--bg-card);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    border-top: 2px solid var(--border-brass);
  }

  @media (min-width: 769px) {
    .oi-bottom-nav {
      display: none;
    }
  }

  .tab-link {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.18rem;
    min-width: 0;
    text-decoration: none;
    color: var(--ink-secondary);
    font-size: 0.72rem;
    font-weight: 700;
    min-height: var(--touch-target);
    transition: color var(--transition-fast), background-color var(--transition-fast),
      transform 200ms var(--ease-spring-spatial);
  }

  .tab-link::before {
    content: '';
    position: absolute;
    top: 0;
    inset-inline: 22%;
    height: 2.5px;
    border-radius: 0 0 999px 999px;
    background-color: var(--accent-terracotta);
    transform: scaleX(0);
    transition: transform 280ms var(--ease-spring-spatial);
  }

  .tab-link:active {
    transform: scale(0.96);
  }

  .tab-link.active {
    color: var(--brand-indigo);
    background-color: rgba(22, 45, 80, 0.06);
  }

  .tab-link.active::before {
    transform: scaleX(1);
  }

  .tab-icon {
    font-size: 1.05rem;
    line-height: 1;
  }

  .tab-label {
    line-height: 1.1;
  }
</style>

<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    open: boolean;
    tone?: 'neutral' | 'correct' | 'shield' | 'info';
    ariaLabel?: string;
    role?: 'region' | 'dialog' | 'status';
    modal?: boolean;
    onClose?: () => void;
    class?: string;
    children?: Snippet;
    actions?: Snippet;
  }

  let {
    open,
    tone = 'neutral',
    ariaLabel = 'Feedback drawer',
    role = 'region',
    modal = false,
    onClose,
    class: className = '',
    children,
    actions,
  }: Props = $props();

  function handleKeydown(e: KeyboardEvent) {
    if (open && onClose && e.key === 'Escape') {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  {#if modal}
    <div
      class="oi-drawer-backdrop"
      aria-hidden="true"
      onclick={() => onClose?.()}
    ></div>
  {/if}

  <div
    class="feedback-drawer oi-drawer oi-drawer-{tone} {className}"
    class:is-correct={tone === 'correct'}
    class:is-shield={tone === 'shield'}
    {role}
    aria-label={ariaLabel}
    aria-live={role === 'status' ? 'polite' : undefined}
  >
    <div class="oi-drawer-inner">
      <div class="oi-drawer-body">
        {@render children?.()}
      </div>
      {#if actions}
        <div class="oi-drawer-actions">
          {@render actions()}
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .oi-drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 55;
    background: rgba(15, 32, 58, 0.34);
    animation: oiBackdropFade 180ms var(--ease-out-quint) both;
  }

  .oi-drawer {
    animation: oiDrawerSlideUp 280ms var(--ease-drawer) both;
  }

  .oi-drawer-info {
    border-top-color: var(--brand-indigo);
  }

  .oi-drawer-inner {
    width: min(860px, 100%);
    margin-inline: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.9rem 1.25rem;
  }

  .oi-drawer-body {
    flex: 1 1 320px;
    min-width: 0;
  }

  .oi-drawer-actions {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-shrink: 0;
  }

  @keyframes oiBackdropFade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes oiDrawerSlideUp {
    from {
      transform: translateY(24px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
</style>

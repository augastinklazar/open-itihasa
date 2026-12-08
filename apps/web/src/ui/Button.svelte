<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    variant?: 'primary' | 'secondary' | 'accent' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    fullWidth?: boolean;
    ariaLabel?: string;
    ariaPressed?: boolean;
    class?: string;
    onclick?: (e: MouseEvent) => void;
    children?: Snippet;
  }

  let {
    variant = 'primary',
    size = 'md',
    type = 'button',
    disabled = false,
    fullWidth = false,
    ariaLabel,
    ariaPressed,
    class: className = '',
    onclick,
    children,
  }: Props = $props();
</script>

<button
  {type}
  {disabled}
  aria-label={ariaLabel}
  aria-pressed={ariaPressed}
  class="oi-btn oi-btn-{variant} oi-btn-{size} {fullWidth ? 'oi-btn-full' : ''} {className}"
  {onclick}
>
  {@render children?.()}
</button>

<style>
  .oi-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    min-height: var(--touch-target);
    min-width: var(--touch-target);
    padding: 0.55rem 1.15rem;
    border-radius: var(--radius-md);
    font-family: var(--font-sans);
    font-size: 0.94rem;
    font-weight: 700;
    letter-spacing: 0.01em;
    cursor: pointer;
    user-select: none;
    transition: transform 150ms var(--ease-out-quint), box-shadow 150ms var(--ease-out-quint),
      background-color 150ms var(--ease-out-quint), border-color 150ms var(--ease-out-quint);
  }

  .oi-btn-sm {
    min-height: 36px;
    padding: 0.35rem 0.85rem;
    font-size: 0.84rem;
  }

  .oi-btn-lg {
    min-height: 52px;
    padding: 0.75rem 1.45rem;
    font-size: 1.02rem;
  }

  .oi-btn-full {
    width: 100%;
  }

  .oi-btn-primary {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border: 1px solid var(--brand-indigo-deep);
    box-shadow: 0 3px 0 var(--brand-indigo-deep);
  }

  .oi-btn-primary:not(:disabled):hover {
    background-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .oi-btn-primary {
    color: #0b0f14;
  }

  .oi-btn-secondary {
    background-color: var(--bg-card);
    color: var(--ink-primary);
    border: 1px solid var(--border-brass);
    box-shadow: 0 2px 0 var(--border-manuscript);
  }

  .oi-btn-secondary:not(:disabled):hover {
    background-color: var(--bg-folio);
    border-color: var(--brand-indigo);
  }

  .oi-btn-accent {
    background-color: var(--accent-terracotta);
    color: #ffffff;
    border: 1px solid var(--accent-terracotta-ink);
    box-shadow: 0 3px 0 #7b2d14;
  }

  .oi-btn-accent:not(:disabled):hover {
    background-color: var(--accent-terracotta-ink);
  }

  .oi-btn-ghost {
    background-color: transparent;
    color: var(--ink-primary);
    border: 1px solid transparent;
    box-shadow: none;
  }

  .oi-btn-ghost:not(:disabled):hover {
    background-color: rgba(22, 45, 80, 0.06);
    border-color: var(--border-manuscript);
  }

  .oi-btn:not(:disabled):active {
    transform: scale(0.97);
    box-shadow: 0 1px 0 var(--brand-indigo-deep);
  }

  .oi-btn-secondary:not(:disabled):active,
  .oi-btn-ghost:not(:disabled):active {
    box-shadow: none;
  }

  .oi-btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
</style>

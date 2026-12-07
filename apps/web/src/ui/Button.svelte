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
    font-size: 0.95rem;
    font-weight: 700;
    letter-spacing: 0.01em;
    cursor: pointer;
    user-select: none;
    transition: transform var(--transition-fast), box-shadow var(--transition-fast),
      background-color var(--transition-fast);
  }

  .oi-btn-sm {
    min-height: 36px;
    padding: 0.35rem 0.8rem;
    font-size: 0.85rem;
  }

  .oi-btn-lg {
    min-height: 52px;
    padding: 0.75rem 1.45rem;
    font-size: 1.05rem;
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

  :global([data-theme='high-contrast']) .oi-btn-primary {
    color: #0b0f14;
  }

  .oi-btn-secondary {
    background-color: var(--bg-card);
    color: var(--ink-primary);
    border: 1px solid var(--border-brass);
    box-shadow: 0 3px 0 var(--border-manuscript);
  }

  .oi-btn-accent {
    background-color: var(--accent-terracotta);
    color: #ffffff;
    border: 1px solid var(--accent-terracotta-ink);
    box-shadow: 0 3px 0 #7b2d14;
  }

  .oi-btn-ghost {
    background-color: transparent;
    color: var(--ink-primary);
    border: 1px solid transparent;
    box-shadow: none;
  }

  .oi-btn:not(:disabled):active {
    transform: translateY(2px);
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

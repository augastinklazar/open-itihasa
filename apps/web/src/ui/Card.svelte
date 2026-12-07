<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    variant?: 'folio' | 'elevated' | 'advisory';
    padding?: 'sm' | 'md' | 'lg';
    class?: string;
    children?: Snippet;
  }

  let {
    variant = 'folio',
    padding = 'md',
    class: className = '',
    children,
  }: Props = $props();
</script>

<div class="oi-card oi-card-{variant} oi-card-pad-{padding} {className}">
  {@render children?.()}
</div>

<style>
  .oi-card {
    border-radius: var(--radius-md);
    color: var(--ink-primary);
  }

  .oi-card-folio {
    background-color: var(--bg-card);
    border: 1px solid var(--border-manuscript);
    border-inline-start: 4px solid var(--accent-brass);
    box-shadow: var(--shadow-folio);
  }

  .oi-card-elevated {
    background-color: var(--bg-elevated);
    border: 1px solid var(--border-manuscript);
    box-shadow: var(--shadow-card);
  }

  .oi-card-advisory {
    background-color: var(--bg-folio);
    border: 1px solid var(--accent-terracotta);
    border-inline-start: 5px solid var(--accent-terracotta);
  }

  .oi-card-pad-sm {
    padding: 0.75rem 0.95rem;
  }

  .oi-card-pad-md {
    padding: 1.15rem 1.25rem;
  }

  .oi-card-pad-lg {
    padding: 1.5rem 1.65rem;
  }
</style>

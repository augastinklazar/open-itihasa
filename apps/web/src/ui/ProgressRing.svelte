<script lang="ts">
  interface Props {
    value: number;
    max?: number;
    size?: number;
    strokeWidth?: number;
    label?: string;
    tone?: 'indigo' | 'brass' | 'emerald' | 'terracotta';
  }

  let {
    value,
    max = 100,
    size = 56,
    strokeWidth = 5,
    label,
    tone = 'brass',
  }: Props = $props();

  const pct = $derived(
    max <= 0 ? 0 : Math.max(0, Math.min(100, Math.round((value / max) * 100))),
  );
  const radius = $derived((size - strokeWidth) / 2);
  const circumference = $derived(2 * Math.PI * radius);
  const dashOffset = $derived(circumference * (1 - pct / 100));

  const toneColor = $derived.by(() => {
    switch (tone) {
      case 'indigo':
        return 'var(--brand-indigo)';
      case 'emerald':
        return 'var(--accent-emerald)';
      case 'terracotta':
        return 'var(--accent-terracotta)';
      default:
        return 'var(--accent-brass)';
    }
  });
</script>

<div
  class="oi-ring"
  style="width:{size}px;height:{size}px;"
  role="progressbar"
  aria-valuenow={pct}
  aria-valuemin={0}
  aria-valuemax={100}
  aria-label={label ?? `${pct}% progress`}
>
  <svg width={size} height={size} viewBox="0 0 {size} {size}" aria-hidden="true">
    <circle
      class="oi-ring-track"
      cx={size / 2}
      cy={size / 2}
      r={radius}
      fill="none"
      stroke="var(--border-manuscript)"
      stroke-width={strokeWidth}
    />
    <circle
      class="oi-ring-fill"
      cx={size / 2}
      cy={size / 2}
      r={radius}
      fill="none"
      stroke={toneColor}
      stroke-width={strokeWidth}
      stroke-linecap="round"
      stroke-dasharray={circumference}
      stroke-dashoffset={dashOffset}
      transform="rotate(-90 {size / 2} {size / 2})"
    />
  </svg>
  <span class="oi-ring-text">{pct}%</span>
</div>

<style>
  .oi-ring {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .oi-ring svg {
    display: block;
  }

  .oi-ring-fill {
    transition: stroke-dashoffset 480ms var(--ease-spring-spatial), stroke 220ms var(--ease-effects);
  }

  .oi-ring-text {
    position: absolute;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.72rem;
    font-weight: 500;
    color: var(--ink-primary);
  }
</style>

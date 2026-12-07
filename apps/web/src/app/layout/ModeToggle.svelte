<script lang="ts">
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';

  function selectMode(mode: 'beginner' | 'exam') {
    if (settings.learningMode === mode) return;
    settings.setLearningMode(mode);
    playChime('tap');
  }
</script>

<div class="mode-toggle-pill" role="group" aria-label="Learning Mode">
  <button
    type="button"
    class="mode-toggle-option"
    class:is-active={settings.learningMode === 'beginner'}
    aria-pressed={settings.learningMode === 'beginner'}
    title="Beginner — story-first, plain language"
    onclick={() => selectMode('beginner')}
  >
    Beginner
  </button>
  <button
    type="button"
    class="mode-toggle-option"
    class:is-active={settings.learningMode === 'exam'}
    aria-pressed={settings.learningMode === 'exam'}
    title="Exam Ready — NCERT dates, Board Map & CUET notes"
    onclick={() => selectMode('exam')}
  >
    Exam Ready
  </button>
</div>

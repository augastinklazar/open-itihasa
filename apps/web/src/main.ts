import '@fontsource/fraunces/latin-400.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource/fraunces/latin-700.css';
import '@fontsource/fraunces/latin-400-italic.css';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import './app.css';
import { mount } from 'svelte';
import App from './app/App.svelte';
import { initI18n } from './core/media/i18n';
import { settings } from './core/settings.svelte';
import { ensureDefaultProfile } from './core/storage/db';

async function bootstrap() {
  const defaultProfile = await ensureDefaultProfile();
  if (!settings.activeProfileId) {
    settings.setActiveProfile(defaultProfile.id);
  }
  await initI18n(settings.language);

  const target = document.getElementById('app');
  if (target) {
    mount(App, { target });
  }
}

void bootstrap();

import './app.css';
import { mount } from 'svelte';
import App from './App.svelte';
import { ensureDefaultProfile } from './lib/db';
import { initI18n } from './lib/i18n';
import { settings } from './lib/settings.svelte';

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

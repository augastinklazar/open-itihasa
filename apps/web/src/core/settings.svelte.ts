import type {
  ChallengeMode,
  FontSizeMode,
  LensMode,
  SettingsState,
  SupportedLang,
  ThemeMode,
} from './content/schemas';
import { setLanguage } from './media/i18n';
import { DEFAULT_PROFILE_ID } from './storage/db';

const STORAGE_KEY = 'open-itihasa-settings-v1';

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function lensFromChallengeMode(mode: ChallengeMode): LensMode {
  return mode === 'cuet_upsc' ? 'exam' : 'explorer';
}

function challengeModeFromLens(lens: LensMode): ChallengeMode {
  return lens === 'exam' ? 'cuet_upsc' : 'standard';
}

function loadInitialSettings(): SettingsState {
  const defaults: SettingsState = {
    theme: 'archival',
    smartboardMode: false,
    fontSize: 'normal',
    reducedMotion: detectReducedMotion(),
    ttsEnabled: false,
    sfxVolume: 0.5,
    challengeMode: 'standard',
    lensMode: 'explorer',
    simulateDust: false,
    activeProfileId: DEFAULT_PROFILE_ID,
    language: 'en',
  };

  if (typeof localStorage === 'undefined') return defaults;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SettingsState>;
    const challengeMode: ChallengeMode =
      parsed.challengeMode === 'cuet_upsc' ? 'cuet_upsc' : 'standard';
    const lensMode: LensMode =
      parsed.lensMode === 'exam' || parsed.lensMode === 'explorer'
        ? parsed.lensMode
        : lensFromChallengeMode(challengeMode);

    return {
      theme: parsed.theme === 'high-contrast' ? 'high-contrast' : 'archival',
      smartboardMode: Boolean(parsed.smartboardMode),
      fontSize:
        parsed.fontSize === 'large' || parsed.fontSize === 'xlarge' ? parsed.fontSize : 'normal',
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : defaults.reducedMotion,
      ttsEnabled: Boolean(parsed.ttsEnabled),
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && parsed.sfxVolume >= 0 && parsed.sfxVolume <= 1
          ? parsed.sfxVolume
          : 0.5,
      challengeMode: challengeModeFromLens(lensMode),
      lensMode,
      simulateDust: Boolean(parsed.simulateDust),
      activeProfileId:
        typeof parsed.activeProfileId === 'string' && parsed.activeProfileId.length > 0
          ? parsed.activeProfileId
          : DEFAULT_PROFILE_ID,
      language:
        parsed.language &&
        (['en', 'hi', 'ta', 'bn', 'ml', 'te', 'ur'] as const).includes(parsed.language)
          ? parsed.language
          : 'en',
    };
  } catch {
    return defaults;
  }
}

function applyDomAttributes(state: SettingsState): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = state.theme;
  root.dataset.smartboard = state.smartboardMode ? 'true' : 'false';
  root.dataset.fontSize = state.fontSize;
  root.dataset.reducedMotion = state.reducedMotion ? 'true' : 'false';
  root.dataset.lens = state.lensMode;
}

function persist(state: SettingsState): void {
  applyDomAttributes(state);
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing modes.
  }
}

class ReactiveSettings {
  theme = $state<ThemeMode>('archival');
  smartboardMode = $state<boolean>(false);
  fontSize = $state<FontSizeMode>('normal');
  reducedMotion = $state<boolean>(false);
  ttsEnabled = $state<boolean>(false);
  sfxVolume = $state<number>(0.5);
  challengeMode = $state<ChallengeMode>('standard');
  lensMode = $state<LensMode>('explorer');
  simulateDust = $state<boolean>(false);
  activeProfileId = $state<string>(DEFAULT_PROFILE_ID);
  language = $state<SupportedLang>('en');

  constructor() {
    const initial = loadInitialSettings();
    this.theme = initial.theme;
    this.smartboardMode = initial.smartboardMode;
    this.fontSize = initial.fontSize;
    this.reducedMotion = initial.reducedMotion;
    this.ttsEnabled = initial.ttsEnabled;
    this.sfxVolume = initial.sfxVolume;
    this.challengeMode = initial.challengeMode;
    this.lensMode = initial.lensMode;
    this.simulateDust = initial.simulateDust;
    this.activeProfileId = initial.activeProfileId;
    this.language = initial.language;
    applyDomAttributes(initial);
  }

  private snapshot(): SettingsState {
    return {
      theme: this.theme,
      smartboardMode: this.smartboardMode,
      fontSize: this.fontSize,
      reducedMotion: this.reducedMotion,
      ttsEnabled: this.ttsEnabled,
      sfxVolume: this.sfxVolume,
      challengeMode: this.challengeMode,
      lensMode: this.lensMode,
      simulateDust: this.simulateDust,
      activeProfileId: this.activeProfileId,
      language: this.language,
    };
  }

  setTheme(theme: ThemeMode): void {
    this.theme = theme;
    persist(this.snapshot());
  }

  toggleTheme(): void {
    this.setTheme(this.theme === 'archival' ? 'high-contrast' : 'archival');
  }

  setSmartboardMode(enabled: boolean): void {
    this.smartboardMode = enabled;
    persist(this.snapshot());
  }

  setFontSize(size: FontSizeMode): void {
    this.fontSize = size;
    persist(this.snapshot());
  }

  setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
    persist(this.snapshot());
  }

  setTtsEnabled(enabled: boolean): void {
    this.ttsEnabled = enabled;
    persist(this.snapshot());
  }

  setSfxVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    persist(this.snapshot());
  }

  setChallengeMode(mode: ChallengeMode): void {
    this.challengeMode = mode;
    this.lensMode = lensFromChallengeMode(mode);
    persist(this.snapshot());
  }

  setLensMode(lens: LensMode): void {
    this.lensMode = lens;
    this.challengeMode = challengeModeFromLens(lens);
    persist(this.snapshot());
  }

  setSimulateDust(enabled: boolean): void {
    this.simulateDust = enabled;
    persist(this.snapshot());
  }

  setActiveProfile(profileId: string): void {
    this.activeProfileId = profileId;
    persist(this.snapshot());
  }

  async setLanguage(lang: SupportedLang): Promise<void> {
    this.language = lang;
    persist(this.snapshot());
    await setLanguage(lang);
  }
}

export const settings = new ReactiveSettings();

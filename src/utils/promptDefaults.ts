import {
  DEFAULT_VOICE_NAME,
  getDefaultStyleForVoice,
  type VoiceName,
} from './voiceover';

const STORAGE_KEY = 'ototox_prompt_defaults_v1';

export interface SavedReelPromptDefault {
  script: string;
  voice: VoiceName;
  stylePrompt: string;
  updatedAt: string;
}

export interface SavedDefaultsStore {
  preferredVoice: VoiceName;
  reels: Record<number, SavedReelPromptDefault>;
}

const EMPTY_STORE: SavedDefaultsStore = {
  preferredVoice: DEFAULT_VOICE_NAME,
  reels: {},
};

export function loadSavedDefaults(): SavedDefaultsStore {
  if (typeof window === 'undefined') return EMPTY_STORE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STORE;
    const parsed = JSON.parse(raw) as Partial<SavedDefaultsStore>;
    return {
      preferredVoice: parsed.preferredVoice ?? DEFAULT_VOICE_NAME,
      reels: parsed.reels && typeof parsed.reels === 'object' ? parsed.reels : {},
    };
  } catch {
    return EMPTY_STORE;
  }
}

export function persistSavedDefaults(store: SavedDefaultsStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export function resolveReelDefaults(
  reelId: number,
  originalScript: string,
  store: SavedDefaultsStore
): { script: string; voice: VoiceName; stylePrompt: string; isCustomDefault: boolean } {
  const saved = store.reels[reelId];
  if (saved) {
    return {
      script: saved.script,
      voice: saved.voice,
      stylePrompt: saved.stylePrompt || getDefaultStyleForVoice(saved.voice),
      isCustomDefault: true,
    };
  }
  const voice = store.preferredVoice || DEFAULT_VOICE_NAME;
  return {
    script: originalScript,
    voice,
    stylePrompt: getDefaultStyleForVoice(voice),
    isCustomDefault: false,
  };
}

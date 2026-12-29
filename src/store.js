// Simple JSON-file settings store (avoids native modules so `npm install` stays clean).
const path = require('path');
const { app, safeStorage } = require('electron');
const { createFileStore } = require('./settings-store-core');
const { normalizeBaseUrl } = require('./openai-compatible');

const FILE = path.join(app.getPath('userData'), 'cue-data.json');

// Cap on the user's custom response rules. Generous but bounded: anything longer
// should live in a real prompt file, not in a settings field.
const MAX_AI_RULES_CHARS = 2000;
const MIN_OPACITY = 0.2;
const MAX_OPACITY = 1;

function clampOpacity(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_OPACITY, Math.max(MIN_OPACITY, Math.round(n * 100) / 100));
}

const DEFAULTS = {
  provider: 'openai',
  sttProvider: 'auto',
  localWhisper: {
    modelId: 'large-v3-turbo',
    language: 'auto',
    threads: 0
  },
  // Audio device selection. Empty string = follow the OS default. micDeviceId is
  // fed to getUserMedia (the voice cue hears); speakerDeviceId is the output the
  // in-app audio test plays back through (setSinkId).
  micDeviceId: '',
  speakerDeviceId: '',
  smart: false,
  baseUrl: '',
  minimaxRegion: 'global_en',
  apiKeys: { openai: '', anthropic: '', gemini: '', deepgram: '', custom: '', ollama: '', groq: '', minimax: '', azure: '' },
  azureEndpoint: '',
  // Tab 2: Profile
  resumeText: '',
  jobDescription: '',
  // Tab 3: Interview Prep
  starStories: '',       // 3-5 behavioral STAR stories in plain English
  whyCompany: '',        // Why do you want to work here?
  whyLeaving: '',        // Why are you leaving your current job?
  workStyle: '',         // How you work, decision-making style, values
  // Tab 4: Q&A
  salaryTarget: '',      // e.g. "$150k-$180k base + equity"
  questionsToAsk: '',    // Questions to ask the interviewer
  // Tab 5: Style — custom response rules
  aiRules: '',
  // Meeting memory / transcript persistence is opt-in for privacy.
  meetingMemoryEnabled: false,
  // Overlay opacity (1 = fully opaque). Clamped so the window never vanishes.
  opacity: 1,
  // Global keyboard shortcut overrides, keyed by action id (see src/shortcuts.js).
  shortcuts: {},
  // Window position
  windowX: null,
  windowY: null,
  models: {
    openai: { fast: 'gpt-4o-mini', smart: 'gpt-4o' },
    anthropic: { fast: 'claude-3-5-haiku-latest', smart: 'claude-3-5-sonnet-latest' },
    gemini: { fast: 'gemini-2.5-flash', smart: 'gemini-2.5-flash' },
    custom: { fast: '', smart: '' },
    ollama: { fast: 'llama3.2', smart: 'llama3.3' },
    groq: { fast: 'llama-3.1-8b-instant', smart: 'llama-3.3-70b-versatile' },
    minimax: { fast: 'MiniMax-M2.7', smart: 'MiniMax-M3' },
    azure: { fast: 'gpt-4o-mini', smart: 'gpt-4o' }
  }
};

function deepMerge(base, over) {
  const out = Array.isArray(base) ? base.slice() : { ...base };
  for (const k of Object.keys(over || {})) {
    if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && typeof base[k] === 'object') {
      out[k] = deepMerge(base[k], over[k]);
    } else {
      if (k === 'aiRules' && typeof over[k] === 'string') {
        out[k] = over[k].slice(0, MAX_AI_RULES_CHARS);
      } else {
        out[k] = over[k];
      }
    }
  }
  return out;
}

function createStore({ filePath = FILE, safeStorageImpl = safeStorage } = {}) {
  const fileStore = createFileStore(filePath, path.basename(filePath));
  let data = null;
  let lastError = null;

  function canEncrypt() {
    try {
      return !!(safeStorageImpl && typeof safeStorageImpl.isEncryptionAvailable === 'function' && safeStorageImpl.isEncryptionAvailable());
    } catch {
      return false;
    }
  }

  function serializeForDisk(settings) {
    const out = { ...settings };
    delete out.encryptedApiKeys;
    if (canEncrypt()) {
      const encrypted = {};
      const keys = settings.apiKeys || {};
      for (const [k, val] of Object.entries(keys)) {
        if (typeof val === 'string' && val.length > 0) {
          encrypted[k] = safeStorageImpl.encryptString(val).toString('base64');
        }
      }
      out.encryptedApiKeys = encrypted;
      // Never persist plaintext keys alongside encryptedApiKeys.
      out.apiKeys = Object.fromEntries(Object.keys(DEFAULTS.apiKeys).map((k) => [k, '']));
    }
    return out;
  }

  function save() {
    try {
      fileStore.persist(serializeForDisk(data));
      lastError = null;
      return true;
    } catch (e) {
      lastError = e;
      console.error('[store] save failed:', e && e.message ? e.message : String(e));
      return false;
    }
  }

  function load() {
    if (data) return data;
    const loaded = fileStore.load();
    if (!loaded) {
      data = deepMerge(DEFAULTS, {});
      return data;
    }

    const raw = loaded.data || {};
    const encrypted = raw && typeof raw.encryptedApiKeys === 'object' ? raw.encryptedApiKeys : null;
    const rawPlainKeys = raw && typeof raw.apiKeys === 'object' ? raw.apiKeys : {};
    const merged = deepMerge(DEFAULTS, raw);
    merged.opacity = clampOpacity(merged.opacity);
    delete merged.encryptedApiKeys;

    let migratedPlaintext = false;
    if (canEncrypt()) {
      for (const k of Object.keys(merged.apiKeys)) {
        const plainVal = typeof rawPlainKeys[k] === 'string' ? rawPlainKeys[k] : '';
        if (plainVal) {
          // Migrate legacy plaintext key to safeStorage on disk.
          merged.apiKeys[k] = plainVal;
          migratedPlaintext = true;
        } else if (encrypted && typeof encrypted[k] === 'string' && encrypted[k].length > 0) {
          try {
            merged.apiKeys[k] = safeStorageImpl.decryptString(Buffer.from(encrypted[k], 'base64'));
          } catch (e) {
            console.error(`[store] failed to decrypt key for ${k}:`, e && e.message ? e.message : String(e));
            merged.apiKeys[k] = '';
          }
        }
      }
    }

    data = merged;
    if (migratedPlaintext || loaded.recoveredFromBackup) {
      save();
    }
    return data;
  }

  return {
    MAX_AI_RULES_CHARS,
    MIN_OPACITY,
    MAX_OPACITY,
    clampOpacity,
    lastSaveError() { return lastError; },
    getSettings() { return load(); },
    setSettings(patch) {
      load();
      const nextSettings = deepMerge(data, patch || {});
      if (patch && Object.prototype.hasOwnProperty.call(patch, 'shortcuts')) {
        nextSettings.shortcuts = { ...(patch.shortcuts || {}) };
      }
      nextSettings.baseUrl = normalizeBaseUrl(nextSettings.baseUrl);
      nextSettings.opacity = clampOpacity(nextSettings.opacity);
      data = nextSettings;
      save();
      return data;
    }
  };
}

const defaultStore = createStore();

module.exports = {
  ...defaultStore,
  createStore
};

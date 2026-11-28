// Simple JSON-file settings store (avoids native modules so `npm install` stays clean).
const fs = require('fs');
const path = require('path');
const { app, safeStorage } = require('electron');
const { normalizeBaseUrl } = require('./openai-compatible');

const FILE = path.join(app.getPath('userData'), 'cue-data.json');

// Cap on the user's custom response rules. Generous but bounded: anything longer
// should live in a real prompt file, not in a settings field.
const MAX_AI_RULES_CHARS = 2000;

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
  apiKeys: { openai: '', anthropic: '', gemini: '', deepgram: '', custom: '', ollama: '', groq: '', minimax: '' , azure: '' },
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
  // The user writes how the AI should write: e.g. "no em-dashes", "use bullet
  // points", "casual tone". Applied to every LLM mode EXCEPT LeetCode (kept
  // strict for coding problems).
  aiRules: '',
  // Global keyboard shortcut overrides, keyed by action id (see src/shortcuts.js).
  // Empty by default — every action falls back to its built-in accelerator.
  shortcuts: {},
  // Window position
  windowX: null,
  windowY: null,
  models: {
    openai: { fast: 'gpt-4o-mini', smart: 'gpt-4o' },
    anthropic: { fast: 'claude-3-5-haiku-latest', smart: 'claude-3-5-sonnet-latest' },
    // Kept in sync with CURRENT_GEMINI_DEFAULT in src/llm.js — gemini-2.0-flash
    // (the previous default here) was retired by Google on 2026-03-03 and 404s
    // on every request. gemini-2.5-flash is current and free-tier available.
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
  let data = null;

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
      // Atomic write: write to a temp file first, then rename over the real file.
      const dir = path.dirname(filePath);
      fs.mkdirSync(dir, { recursive: true });
      const tmp = filePath + '.tmp';
      const diskPayload = serializeForDisk(data);
      fs.writeFileSync(tmp, JSON.stringify(diskPayload, null, 2), { mode: 0o600 });
      fs.renameSync(tmp, filePath);
    } catch (e) {
      console.error('[store] save failed:', e && e.message ? e.message : String(e));
    }
  }

  function load() {
    if (data) return data;
    let raw = {};
    try {
      raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch {
      data = deepMerge(DEFAULTS, {});
      return data;
    }

    const encrypted = raw && typeof raw.encryptedApiKeys === 'object' ? raw.encryptedApiKeys : null;
    const rawPlainKeys = raw && typeof raw.apiKeys === 'object' ? raw.apiKeys : {};
    const merged = deepMerge(DEFAULTS, raw);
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
    if (migratedPlaintext) {
      save();
    }
    return data;
  }

  return {
    MAX_AI_RULES_CHARS,
    getSettings() { return load(); },
    setSettings(patch) {
      load();
      const nextSettings = deepMerge(data, patch || {});
      // `shortcuts` is an override map where an absent key means "use the default".
      // deepMerge never deletes keys, so a deep merge would make cleared rebinds
      // (and "Reset to defaults") sticky. Replace it wholesale instead.
      if (patch && Object.prototype.hasOwnProperty.call(patch, 'shortcuts')) {
        nextSettings.shortcuts = { ...(patch.shortcuts || {}) };
      }
      nextSettings.baseUrl = normalizeBaseUrl(nextSettings.baseUrl);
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

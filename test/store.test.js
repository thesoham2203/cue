const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');

function loadStoreWithElectronMock(userDataDir, safeStorageMock) {
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === 'electron') {
      return {
        app: { getPath: () => userDataDir },
        safeStorage: safeStorageMock
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };
  const storePath = require.resolve('../src/store');
  delete require.cache[storePath];
  try {
    return require('../src/store');
  } finally {
    Module._load = originalLoad;
  }
}

function makeFakeSafeStorage(available = true) {
  return {
    isEncryptionAvailable: () => available,
    encryptString: (str) => Buffer.from(`enc:${str}`, 'utf8'),
    decryptString: (buf) => {
      const s = buf.toString('utf8');
      if (!s.startsWith('enc:')) throw new Error('corrupt ciphertext');
      return s.slice(4);
    }
  };
}

test('store encrypts apiKeys on disk when safeStorage is available and decrypts on load', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cue-store-enc-'));
  try {
    const filePath = path.join(dir, 'cue-data.json');
    const safeStorage = makeFakeSafeStorage(true);
    const { createStore } = loadStoreWithElectronMock(dir, safeStorage);

    const s1 = createStore({ filePath, safeStorageImpl: safeStorage });
    s1.setSettings({ apiKeys: { openai: 'sk-secret-123', deepgram: 'dg-secret-456' } });

    const disk = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.equal(disk.apiKeys.openai, '', 'plaintext openai key must not be persisted on disk');
    assert.equal(disk.apiKeys.deepgram, '', 'plaintext deepgram key must not be persisted on disk');
    assert.ok(disk.encryptedApiKeys.openai, 'encrypted openai key must be stored');
    assert.ok(disk.encryptedApiKeys.deepgram, 'encrypted deepgram key must be stored');

    const s2 = createStore({ filePath, safeStorageImpl: safeStorage });
    const loaded = s2.getSettings();
    assert.equal(loaded.apiKeys.openai, 'sk-secret-123');
    assert.equal(loaded.apiKeys.deepgram, 'dg-secret-456');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('store migrates legacy plaintext apiKeys to encryptedApiKeys on load', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cue-store-mig-'));
  try {
    const filePath = path.join(dir, 'cue-data.json');
    fs.writeFileSync(filePath, JSON.stringify({
      provider: 'gemini',
      apiKeys: { gemini: 'AIza-legacy-key', openai: '' }
    }), 'utf8');

    const safeStorage = makeFakeSafeStorage(true);
    const { createStore } = loadStoreWithElectronMock(dir, safeStorage);
    const s = createStore({ filePath, safeStorageImpl: safeStorage });
    const loaded = s.getSettings();

    assert.equal(loaded.apiKeys.gemini, 'AIza-legacy-key');
    const disk = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.equal(disk.apiKeys.gemini, '', 'legacy plaintext key must be cleared after migration');
    assert.ok(disk.encryptedApiKeys.gemini, 'migrated key must be encrypted on disk');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('store preserves plaintext apiKeys without data loss when safeStorage is unavailable', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cue-store-noenc-'));
  try {
    const filePath = path.join(dir, 'cue-data.json');
    const safeStorage = makeFakeSafeStorage(false);
    const { createStore } = loadStoreWithElectronMock(dir, safeStorage);

    const s1 = createStore({ filePath, safeStorageImpl: safeStorage });
    s1.setSettings({ apiKeys: { openai: 'sk-plain-fallback' } });

    const s2 = createStore({ filePath, safeStorageImpl: safeStorage });
    assert.equal(s2.getSettings().apiKeys.openai, 'sk-plain-fallback');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

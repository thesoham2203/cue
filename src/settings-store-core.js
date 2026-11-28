// Durable, atomic JSON file persistence for cue's settings store.
//
// Writes are atomic with a .bak snapshot:
//   1. serialize to FILE.tmp
//   2. copy the previous FILE to FILE.bak (best-effort, one generation)
//   3. rename TMP over FILE (with Windows antivirus/indexer EPERM in-place fallback)
// On load, a corrupt or truncated FILE is recovered from FILE.bak before
// falling back to defaults.
const fs = require('fs');
const path = require('path');

const FILE_MODE = 0o600;

function createFileStore(resolveUserDataDir, label) {
  let filePath = null;
  function mainPath() {
    if (!filePath) filePath = typeof resolveUserDataDir === 'function' ? path.join(resolveUserDataDir(), label) : resolveUserDataDir;
    return filePath;
  }
  const tmpPath = () => mainPath() + '.tmp';
  const bakPath = () => mainPath() + '.bak';

  function readJson(candidate) {
    return JSON.parse(fs.readFileSync(candidate, 'utf8'));
  }

  function chmodQuiet(target) {
    try { fs.chmodSync(target, FILE_MODE); } catch (_) { /* unsupported on this fs */ }
  }

  /**
   * @returns {{ data: object, recoveredFromBackup: boolean } | null}
   */
  function load() {
    let mainMissing = false;
    try {
      return { data: readJson(mainPath()), recoveredFromBackup: false };
    } catch (e) {
      mainMissing = e && e.code === 'ENOENT';
      if (!mainMissing) console.error('[cue] cannot read ' + mainPath() + ':', e && e.message);
    }

    try {
      const data = readJson(bakPath());
      console.error('[cue] ' + label + ' was lost or corrupt — recovered settings from backup');
      return { data, recoveredFromBackup: true };
    } catch (bakErr) {
      if (!(bakErr && bakErr.code === 'ENOENT')) {
        console.error('[cue] cannot read backup ' + bakPath() + ':', bakErr && bakErr.message);
      }
    }

    if (!mainMissing) console.error('[cue] no usable backup for ' + label + '; starting from defaults');
    return null;
  }

  function persist(data) {
    const target = mainPath();
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const json = JSON.stringify(data, null, 2);
    fs.writeFileSync(tmpPath(), json, { mode: FILE_MODE });
    try {
      if (fs.existsSync(target)) fs.copyFileSync(target, bakPath());
      chmodQuiet(bakPath());
    } catch (_) { /* backup is best-effort; never block the save */ }
    try {
      fs.renameSync(tmpPath(), target);
    } catch (_) {
      // Windows: antivirus/indexers can hold the target open for a moment,
      // making rename fail with EPERM. An in-place write beats losing keys.
      fs.writeFileSync(target, json, { mode: FILE_MODE });
      try { fs.unlinkSync(tmpPath()); } catch (_) {}
    }
    chmodQuiet(target);
  }

  return { load, persist, mainPath, tmpPath, bakPath };
}

module.exports = { createFileStore };

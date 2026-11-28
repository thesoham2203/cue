const path = require('path');
// Inlined rather than imported from `builder-util` (a transitive dependency of
// electron-builder that may not be hoisted in every install).
const Arch = { 0: 'ia32', 1: 'x64', 2: 'armv7l', 3: 'arm64', 4: 'universal',
  ia32: 0, x64: 1, armv7l: 2, arm64: 3, universal: 4 };
const { prepareWhisperRuntime } = require('./prepare-whisper-runtime');

/** Add the matching native runtime after Electron has assembled each target.
 *
 * Opt-in via CUE_BUNDLE_WHISPER=1. Preparing the runtime downloads a pinned
 * whisper.cpp release and verifies its checksum, so leaving it on by default
 * would make every `npm run pack` and every release build depend on the
 * network. Local whisper is one optional speech-to-text provider among
 * several; the app runs fine without the bundled runtime and simply does not
 * offer it.
 */
module.exports = async function afterPack(context) {
  if (!process.env.CUE_BUNDLE_WHISPER) {
    console.log('[cue] Skipping the bundled whisper runtime (set CUE_BUNDLE_WHISPER=1 to include it).');
    return;
  }
  const platform = context.packager.platform.nodeName;
  const architecture = typeof context.arch === 'number' ? Arch[context.arch] : context.arch;
  if (!platform || !architecture) throw new Error('electron-builder did not provide a runtime target.');

  const outputDirectory = path.join(context.appOutDir, 'resources', 'whisper-runtime');
  await prepareWhisperRuntime({ platform, architecture, outputDirectory });
};

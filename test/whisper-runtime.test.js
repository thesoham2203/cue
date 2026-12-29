const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const test = require('node:test');

const { getRuntimeTarget } = require('../src/whisper-runtime-manifest');

test('locateWhisperRuntime preserves cudaHint when NVIDIA GPU exists without CUDA runtime', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cue-whisper-runtime-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const target = getRuntimeTarget('win32', 'x64');
  const cpuDir = path.join(root, '.cache', 'whisper-runtime', target.key);
  fs.mkdirSync(cpuDir, { recursive: true });
  fs.writeFileSync(path.join(cpuDir, target.executable), 'cpu-binary');

  const gpuDetectPath = require.resolve('../src/gpu-detect');
  const whisperRuntimePath = require.resolve('../src/whisper-runtime');
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === './gpu-detect' && parent && parent.filename === whisperRuntimePath) {
      return {
        detectCudaGpu: () => ({
          available: true,
          gpuName: 'NVIDIA RTX 4070',
          vramMb: 12288,
          recommendedCuda: '12.4.0'
        })
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };
  delete require.cache[whisperRuntimePath];
  delete require.cache[gpuDetectPath];

  t.after(() => {
    Module._load = originalLoad;
    delete require.cache[whisperRuntimePath];
  });

  const { locateWhisperRuntime } = require('../src/whisper-runtime');
  const result = locateWhisperRuntime({
    isPackaged: false,
    resourcesPath: '',
    appPath: root,
    platform: 'win32',
    architecture: 'x64',
    environment: {}
  });

  assert.equal(result.available, true);
  assert.equal(result.gpu, false);
  assert.equal(result.gpuName, 'NVIDIA RTX 4070');
  assert.equal(result.vramMb, 12288);
  assert.equal(result.cudaVersion, '12.4.0');
  assert.match(result.cudaHint, /NVIDIA GPU detected/i);
  assert.match(result.cudaHint, /12\.4\.0/);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const { TranscriptStore } = require('../src/transcript-store');
const { describeState } = require('../src/applink-state');
const { createLLM } = require('../src/llm');
const { createSTT } = require('../src/stt');
const { OpenAIRealtimeSTT, DeepgramStreamingSTT } = require('../src/stt-streaming');

test('TranscriptStore clears both turns and dropped-turn summary', () => {
  const store = new TranscriptStore(3);
  store.push({ channel: 'them', text: 'First question?', ts: 1 });
  store.push({ channel: 'you', text: 'First answer.', ts: 2 });
  store.push({ channel: 'them', text: 'Second question?', ts: 3 });
  store.push({ channel: 'you', text: 'Second answer.', ts: 4 });

  assert.equal(store.turns.length, 3);
  assert.match(store.summary, /First question/);

  store.clear();
  assert.equal(store.turns.length, 0);
  assert.equal(store.summary, '');
});

test('describeState reports hasResumeContext from settings.resumeText', () => {
  const base = {
    state: { capturing: false, busy: false, transcribing: { you: false, them: false } },
    transcript: [],
    sttDisabled: false,
    shortcuts: {},
    windowAlive: true
  };

  const withoutResume = describeState({ ...base, settings: { provider: 'openai', apiKeys: {}, resumeText: '   ' } });
  assert.equal(withoutResume.hasResumeContext, false);

  const withResume = describeState({ ...base, settings: { provider: 'openai', apiKeys: {}, resumeText: 'Senior Engineer at Acme' } });
  assert.equal(withResume.hasResumeContext, true);
});

test('createLLM forwards AbortSignal to Ollama fetch and rejects when aborted', async () => {
  const originalFetch = global.fetch;
  let capturedSignal = null;
  global.fetch = (_url, init) => {
    capturedSignal = init && init.signal;
    return new Promise((_resolve, reject) => {
      if (capturedSignal) {
        capturedSignal.addEventListener('abort', () => {
          const err = new Error('The operation was aborted.');
          err.name = 'AbortError';
          reject(err);
        });
      }
    });
  };

  try {
    const llm = createLLM({ provider: 'ollama', models: { ollama: { fast: 'llama3.2' } } });
    const ac = new AbortController();
    const promise = llm.stream({
      system: 'sys',
      turns: [{ role: 'user', text: 'hi' }],
      signal: ac.signal,
      onToken: () => {}
    });
    assert.equal(capturedSignal, ac.signal);
    ac.abort();
    await assert.rejects(promise, /aborted/i);
  } finally {
    global.fetch = originalFetch;
  }
});

test('createSTT gives concurrent channels independent AbortControllers and abort() cancels all', async () => {
  const stt = createSTT({
    sttProvider: 'gemini',
    apiKeys: { gemini: 'test-key' }
  });
  assert.equal(stt.available, true);

  // Run two concurrent transcribe() calls with short PCM (<3200 bytes returns immediately, so use >=3200)
  // Stub @google/genai by mocking Module._load for this test
  const Module = require('node:module');
  const originalLoad = Module._load;
  const seenSignals = [];
  Module._load = function (request, parent, isMain) {
    if (request === '@google/genai') {
      return {
        GoogleGenAI: class {
          constructor() {
            this.models = {
              generateContent: ({ config }) => new Promise((_res, reject) => {
                const sig = config && config.abortSignal;
                seenSignals.push(sig);
                if (sig) {
                  sig.addEventListener('abort', () => reject(new Error('aborted')));
                }
              })
            };
          }
        }
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  try {
    const pcm = Buffer.alloc(3200, 1);
    const p1 = stt.transcribe(pcm);
    const p2 = stt.transcribe(pcm);

    // Wait a microtask for both calls to register their signals
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(seenSignals.length, 2);
    assert.notEqual(seenSignals[0], seenSignals[1], 'each concurrent channel call must have its own AbortSignal');

    stt.abort();
    const [r1, r2] = await Promise.all([p1, p2]);
    assert.equal(r1.text, '');
    assert.equal(r2.text, '');
    assert.equal(r1.error.message, 'transcribe aborted');
    assert.equal(r2.error.message, 'transcribe aborted');
  } finally {
    Module._load = originalLoad;
  }
});

test('OpenAIRealtimeSTT and DeepgramStreamingSTT cancel pending reconnect timers on disconnect()', async () => {
  for (const Cls of [OpenAIRealtimeSTT, DeepgramStreamingSTT]) {
    const instance = new Cls('test-key');
    let connectCalls = 0;
    instance.connect = () => { connectCalls++; };
    instance._reconnectDelay = 20;

    instance._attemptReconnect();
    assert.ok(instance._reconnectTimer, 'reconnect timer should be scheduled');

    instance.disconnect();
    assert.equal(instance._reconnectTimer, null, 'disconnect() must clear pending reconnect timer');

    await new Promise((r) => setTimeout(r, 40));
    assert.equal(connectCalls, 0, 'connect() must not fire after disconnect()');
  }
});

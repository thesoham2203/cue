const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');

const { giveUpTimer } = require('../src/give-up');
const { checkOwnKey } = require('../src/own-key-check');
const { createFileStore } = require('../src/settings-store-core');
const { buildNotesPrompt, parseNotes } = require('../src/notes');
const { createMeetingStore } = require('../src/meetings');
const { createMeetingMemory } = require('../src/meeting-memory');
const { MODES } = require('../src/prompts');
const {
  isRateLimitError,
  isQuotaError,
  isAuthError,
  formatProviderErrorMessage,
  stopKind,
  refusalFilter,
  readChunk,
  answerText,
  settleAnswer,
  LENGTH_CUT_NOTE
} = require('../src/llm');

test('giveUpTimer aborts signal and rejects expired on timeout, clear() cancels cleanly', async () => {
  const g1 = giveUpTimer(15, 'timed out');
  assert.equal(g1.signal.aborted, false);
  await assert.rejects(g1.expired, /timed out/);
  assert.equal(g1.signal.aborted, true);

  const g2 = giveUpTimer(50, 'should not fire');
  g2.rearm();
  g2.clear();
  await new Promise((r) => setTimeout(r, 70));
  assert.equal(g2.signal.aborted, false);
});

test('checkOwnKey checks Groq key against /openai/v1/models without throwing', async () => {
  const bad = await checkOwnKey({
    provider: 'groq',
    apiKey: 'gsk_bad',
    fetchImpl: async () => ({ status: 401, ok: false })
  });
  assert.equal(bad, 'bad');

  const ok = await checkOwnKey({
    provider: 'groq',
    apiKey: 'gsk_ok',
    fetchImpl: async () => ({ status: 200, ok: true })
  });
  assert.equal(ok, 'ok');

  const offline = await checkOwnKey({
    provider: 'groq',
    apiKey: 'gsk_offline',
    fetchImpl: async () => { throw new Error('ECONNREFUSED'); }
  });
  assert.equal(offline, 'unknown');
});

test('createFileStore writes .bak and recovers from corrupt main file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cue-store-test-'));
  try {
    const store = createFileStore(() => dir, 'cue-data.json');
    store.persist({ provider: 'groq', opacity: 0.85 });
    store.persist({ provider: 'groq', opacity: 0.7 });
    assert.ok(fs.existsSync(store.bakPath()));

    // Corrupt main file
    fs.writeFileSync(store.mainPath(), '{corrupt');
    const recovered = store.load();
    assert.equal(recovered.recoveredFromBackup, true);
    assert.equal(recovered.data.provider, 'groq');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('encodeScreenshot downscales large images and outputs JPEG data URL', () => {
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === 'electron') {
      return { desktopCapturer: {}, screen: {} };
    }
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    const { encodeScreenshot } = require('../src/screen');
    let resizedTo = null;
    const largeImg = {
      getSize: () => ({ width: 3840, height: 2160 }),
      resize: (dims) => {
        resizedTo = dims;
        return { toJPEG: () => Buffer.from('jpeg-bytes') };
      },
      toJPEG: () => Buffer.from('unresized')
    };
    const url = encodeScreenshot(largeImg);
    assert.deepEqual(resizedTo, { width: 1568 });
    assert.ok(url.startsWith('data:image/jpeg;base64,'));
  } finally {
    Module._load = originalLoad;
  }
});

test('Groq rate_limit_exceeded is classified as rate limit, not quota exhaustion', () => {
  const err = new Error('Rate limit reached for model');
  err.status = 429;
  err.code = 'rate_limit_exceeded';
  assert.equal(isQuotaError(err), false);
  assert.equal(isRateLimitError(err), true);
  const msg = formatProviderErrorMessage(err, 'groq', 'llama-3.1-8b-instant');
  assert.match(msg, /Groq is rate-limiting requests right now/);
  assert.doesNotMatch(msg, /billing/);

  const authErr = new Error('Invalid API key');
  authErr.status = 401;
  assert.equal(isAuthError(authErr), true);
  assert.match(formatProviderErrorMessage(authErr, 'groq'), /Groq API key did not work/);
});

test('readChunk reports thinking activity and settleAnswer marks length cuts', () => {
  const activities = [];
  const c1 = readChunk({ choices: [{ delta: { reasoning_content: 'step 1' } }] }, (k) => activities.push(k));
  assert.equal(c1.text, '');
  assert.deepEqual(activities, ['thinking']);

  const tokens = [];
  const ans = answerText((t) => tokens.push(t));
  ans.add('Partial answer');
  const settled = settleAnswer(ans.finish('length'), (t) => tokens.push(t));
  assert.equal(settled, 'Partial answer' + LENGTH_CUT_NOTE);
  assert.equal(stopKind('', false, { cutShort: true }), 'incomplete');

  const rf = refusalFilter();
  assert.equal(rf.push('Good part. The request was rejected because it was considered high risk'), 'Good part. ');
  assert.equal(rf.end('filter'), '');
  assert.equal(rf.refused, true);
});

test('notes + meetings + meetingMemory persist, resume, and build memoryBlock', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cue-meetings-test-'));
  try {
    const file = path.join(dir, 'meetings.json');
    const store = createMeetingStore({ file });
    let nowMs = 100000;
    const mem = createMeetingMemory({
      store,
      now: () => nowMs,
      minTurnsForNotes: 2,
      llmFactory: () => ({
        ready: true,
        stream: async () => [
          'Meeting Summary:',
          'Discussed Groq latency and GPU Whisper.',
          '',
          'Key Points:',
          '- Whisper runs on CUDA',
          '',
          'Decisions:',
          '- Use Groq for chat',
          '',
          'Action Items:',
          '- Port UI fixes',
          '',
          'Follow-Up:',
          '- Test build'
        ].join('\n')
      })
    });

    mem.onTurn({ channel: 'them', text: 'How fast is Groq?', ts: nowMs });
    nowMs += 1000;
    mem.onTurn({ channel: 'you', text: 'Very fast with Whisper on GPU.', ts: nowMs });
    await mem.end();

    assert.equal(store.all().length, 1);
    assert.match(mem.memoryBlock(), /Discussed Groq latency/);
    assert.match(buildNotesPrompt(store.all()[0].transcript), /How fast is Groq/);

    const parsed = parseNotes('Meeting Summary:\nShort summary.\n\nAction Items:\n- Ship it');
    assert.equal(parsed.summary, 'Short summary.');
    assert.deepEqual(parsed.actionItems, ['Ship it']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('recap and followup require a non-empty transcript', () => {
  assert.equal(MODES.recap.transcriptRequired, true);
  assert.equal(MODES.followup.transcriptRequired, true);
});

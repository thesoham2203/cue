const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const test = require('node:test');

const { parseNotes } = require('../src/notes');
const { createMeetingStore, loadMeetingsFile } = require('../src/meetings');

function loadStoreWithElectronMock(userDataDir) {
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === 'electron') {
      return {
        app: { getPath: () => userDataDir },
        safeStorage: { isEncryptionAvailable: () => false }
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

test('parseNotes preserves sections separated by blank lines after headings', () => {
  const raw = [
    'Meeting Summary:',
    '',
    'We reviewed the backend architecture.',
    'Agreed on phased rollout.',
    '',
    'Key Points:',
    '',
    '- Keep settings atomic',
    '- Add CUDA hint',
    '',
    'Decisions:',
    '',
    '- Meeting memory is opt-in',
    '',
    'Action Items:',
    '',
    '- Ship Phase 1 fixes',
    '',
    'Follow-Up:',
    '',
    '- Revisit Notes UI in Phase 4'
  ].join('\n');

  const parsed = parseNotes(raw);
  assert.equal(parsed.summary, 'We reviewed the backend architecture. Agreed on phased rollout.');
  assert.deepEqual(parsed.keyPoints, ['Keep settings atomic', 'Add CUDA hint']);
  assert.deepEqual(parsed.decisions, ['Meeting memory is opt-in']);
  assert.deepEqual(parsed.actionItems, ['Ship Phase 1 fixes']);
  assert.deepEqual(parsed.followUp, ['Revisit Notes UI in Phase 4']);
});

test('createMeetingStore uses followUp array, writes atomically with .bak, and recovers from corruption', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cue-meetings-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'meetings.json');

  const store = createMeetingStore({ file });
  const meeting = store.add();
  assert.deepEqual(meeting.followUp, []);
  store.addTurn(meeting.id, { channel: 'them', text: 'Tell me about your last project.', ts: 1000 });
  store.update(meeting.id, { summary: 'Discussed last project.' });

  assert.equal(fs.existsSync(file), true);
  assert.equal(fs.existsSync(file + '.tmp'), false);
  assert.equal(fs.existsSync(file + '.bak'), true);

  // Corrupt primary meetings.json; loadMeetingsFile should recover the previous .bak snapshot.
  fs.writeFileSync(file, '{not valid json', 'utf8');
  const recovered = loadMeetingsFile(file);
  assert.equal(recovered.length, 1);
  assert.equal(recovered[0].id, meeting.id);
  assert.equal(recovered[0].transcript.length, 1);
});

test('settings store defaults meetingMemoryEnabled to false (opt-in)', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cue-store-memory-default-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const { createStore } = loadStoreWithElectronMock(dir);
  const store = createStore({
    filePath: path.join(dir, 'cue-data.json'),
    safeStorageImpl: { isEncryptionAvailable: () => false }
  });
  assert.equal(store.getSettings().meetingMemoryEnabled, false);
});

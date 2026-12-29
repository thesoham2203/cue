// Meeting history + memory — local JSON-file persistence.
// Lightweight retrieval: returns only the last N summaries for memory injection,
// never the full transcript of every meeting.

const path = require('path');
const crypto = require('crypto');
const { createFileStore } = require('./settings-store-core');

function loadMeetingsFile(file) {
  try {
    const store = createFileStore(file, path.basename(file));
    const loaded = store.load();
    return loaded && Array.isArray(loaded.data) ? loaded.data : [];
  } catch {
    return [];
  }
}

function saveMeetingsFile(file, meetings) {
  try {
    const store = createFileStore(file, path.basename(file));
    store.persist(meetings);
    return true;
  } catch {
    return false;
  }
}

function scoreMeeting(m, needle) {
  let score = 0;
  const fields = [m.title, m.summary, ...[].concat(m.followUp || []), ...m.actionItems, ...m.transcript.map((t) => t.text)];
  for (const f of fields) {
    if (typeof f !== 'string' || !f) continue;
    if (f.toLowerCase().includes(needle)) score += 1;
  }
  return score;
}

function newId() {
  return crypto.randomBytes(16).toString('hex');
}

function createMeetingStore(opts = {}) {
  const file = opts.file;
  let meetings = file ? loadMeetingsFile(file) : [];
  const debounceMs = opts.debounceMs || 0;
  let saveTimer = null;
  function save() {
    if (!file) return;
    if (!debounceMs) { saveMeetingsFile(file, meetings); return; }
    if (saveTimer) return;
    saveTimer = setTimeout(() => { saveTimer = null; saveMeetingsFile(file, meetings); }, debounceMs);
  }

  return {
    file,
    list() { return meetings; },

    flush() {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      if (file) saveMeetingsFile(file, meetings);
    },

    prune(max) {
      if (!(max > 0) || meetings.length <= max) return 0;
      const dropped = meetings.length - max;
      meetings = meetings.slice(-max);
      save();
      return dropped;
    },

    add() {
      const m = {
        id: newId(),
        title: 'Untitled meeting',
        startedAt: Date.now(),
        endedAt: null,
        transcript: [],
        summary: '',
        keyPoints: [],
        decisions: [],
        actionItems: [],
        followUp: [],
        context: ''
      };
      meetings.push(m);
      save();
      return m;
    },

    get(id) {
      return meetings.find((m) => m.id === id) || null;
    },

    update(id, patch) {
      const m = this.get(id);
      if (!m) return null;
      Object.assign(m, patch);
      save();
      return m;
    },

    addTurn(id, turn) {
      const m = this.get(id);
      if (!m) return null;
      m.transcript.push(turn);
      save();
      return m;
    },

    recentSummaries(n = 3) {
      return meetings
        .filter((m) => m.summary)
        .slice(-n)
        .map((m) => ({ id: m.id, title: m.title, startedAt: m.startedAt, summary: m.summary }));
    },

    search(q) {
      if (!q) return [];
      const needle = q.toLowerCase();
      return meetings
        .map((m) => ({ m, score: scoreMeeting(m, needle) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.m)
        .slice(0, 20);
    },

    remove(id) {
      const before = meetings.length;
      meetings = meetings.filter((m) => m.id !== id);
      save();
      return meetings.length < before;
    },

    all() { return meetings.slice(); }
  };
}

module.exports = { loadMeetingsFile, saveMeetingsFile, createMeetingStore };

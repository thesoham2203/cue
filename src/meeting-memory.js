// Meeting memory — wires the meeting store (meetings.js) and notes (notes.js)
// into the live transcript so cue remembers what was said across sessions.

const { buildNotesPrompt, parseNotes } = require('./notes');

const NOTES_SYSTEM =
  'You are cue, writing private meeting notes for the user ("You") from a transcript of a conversation with ' +
  'another party ("Them"). Be factual and specific: keep names, numbers, dates and commitments exactly as said; ' +
  'never invent details that are not in the transcript. Write in clear English.';

const DEFAULTS = {
  resumeWindowMs: 30 * 60 * 1000,
  minTurnsForNotes: 4,
  maxMeetings: 50,
  memoryCount: 3
};

function createMeetingMemory(opts) {
  const { store, llmFactory } = opts;
  const now = opts.now || Date.now;
  const log = opts.log || (() => {});
  const cfg = { ...DEFAULTS, ...opts };
  let current = null;
  let notesTurnCount = 0;
  let notesInFlight = null;
  let notesInFlightFor = null;
  let notesInFlightTurns = 0;
  let notesAgain = null;

  function lastTurnTs(m) {
    return m.transcript.length ? m.transcript[m.transcript.length - 1].ts : m.startedAt;
  }

  function titleFor(summary, startedAt) {
    const first = (summary || '').split(/(?<=[.!?])\s/)[0].trim();
    if (first) return first.length > 60 ? first.slice(0, 57).trimEnd() + '…' : first;
    return 'Meeting on ' + new Date(startedAt).toLocaleDateString();
  }

  async function writeNotes(m) {
    if (!m || m.transcript.length < cfg.minTurnsForNotes) return null;
    const llm = llmFactory();
    if (!llm || !llm.ready) return null;
    const turns = m.transcript.length;
    try {
      const text = await llm.stream({
        system: NOTES_SYSTEM,
        turns: [{ role: 'user', text: buildNotesPrompt(m.transcript) }],
        lengthCut: 'ellipsis',
        onToken: () => {}
      });
      const notes = parseNotes(text);
      if (!notes.summary) return null;
      store.update(m.id, { ...notes, title: titleFor(notes.summary, m.startedAt), notesAt: now(), notesTurns: turns });
      log(`notes written for meeting ${m.id} (${turns} turns)`);
      return { ...notes, turns };
    } catch (e) {
      log(`notes failed for meeting ${m.id}: ${e && e.message}`);
      return null;
    }
  }

  function refresh() {
    if (!current) return Promise.resolve(null);
    if (notesInFlight) {
      if (current === notesInFlightFor && current.transcript.length <= notesInFlightTurns) return notesInFlight;
      if (!notesAgain) notesAgain = notesInFlight.catch(() => null).then(() => { notesAgain = null; return refresh(); });
      return notesAgain;
    }
    if (current.transcript.length === notesTurnCount) return Promise.resolve(null);
    const m = current;
    const count = m.transcript.length;
    notesInFlightFor = m;
    notesInFlightTurns = count;
    notesInFlight = writeNotes(m).then((notes) => { if (notes && current === m) notesTurnCount = count; return notes; })
      .finally(() => { notesInFlight = null; });
    return notesInFlight;
  }

  return {
    get current() { return current; },

    resumeOpen() {
      const all = store.all();
      const last = all[all.length - 1];
      if (!last || last.endedAt) return [];
      if (now() - lastTurnTs(last) <= cfg.resumeWindowMs) {
        current = last;
        notesTurnCount = last.notesTurns || 0;
        log(`resumed meeting ${last.id} (${last.transcript.length} turns)`);
        return last.transcript.slice();
      }
      store.update(last.id, { endedAt: lastTurnTs(last) });
      return [];
    },

    onTurn(turn) {
      if (current && now() - lastTurnTs(current) > cfg.resumeWindowMs) this.end();
      if (!current) {
        current = store.add();
        notesTurnCount = 0;
        store.prune(cfg.maxMeetings);
        log(`meeting ${current.id} started`);
      }
      store.addTurn(current.id, turn);
    },

    refreshNotes() {
      return refresh();
    },

    end() {
      if (!current) return Promise.resolve(null);
      const m = current;
      store.update(m.id, { endedAt: now() });
      const notes = this.refreshNotes();
      current = null;
      notesTurnCount = 0;
      log(`meeting ${m.id} ended (${m.transcript.length} turns)`);
      return notes;
    },

    async catchUp() {
      const pending = store.all().filter((m) => m.endedAt && !m.summary && m.transcript.length >= cfg.minTurnsForNotes);
      let written = 0;
      for (const m of pending) { if (await writeNotes(m)) written++; }
      return written;
    },

    memoryBlock() {
      const items = store.recentSummaries(cfg.memoryCount + 1)
        .filter((m) => !current || m.id !== current.id)
        .slice(-cfg.memoryCount);
      if (!items.length) return null;
      const lines = items.map((m) => `- ${new Date(m.startedAt).toLocaleDateString()} — ${m.title}: ${m.summary}`);
      return 'Previous meetings (for background only; the live transcript is what matters now):\n' + lines.join('\n');
    },

    flush() { store.flush(); }
  };
}

module.exports = { createMeetingMemory, NOTES_SYSTEM };

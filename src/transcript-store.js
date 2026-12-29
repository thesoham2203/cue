const DEFAULT_MAX_TURNS = 200;

/**
 * Summarize dropped (trimmed) transcript turns for LLM context orientation.
 * Returns an empty string when no turns were dropped.
 */
function summarizeDroppedTurns(drops) {
  if (!drops || drops.length === 0) return '';
  const you = drops.filter((t) => t.channel === 'you');
  const them = drops.filter((t) => t.channel === 'them');
  const parts = [];
  if (you.length > 0) parts.push(`${you.length} you ${you.length === 1 ? 'turn' : 'turns'}`);
  if (them.length > 0) {
    const sample = them.slice(0, 5).map((t) => t.text).filter(Boolean);
    const topicHint = sample.length > 0 ? `: ${sample.join(', ')}` : '';
    parts.push(`${them.length} interviewer ${them.length === 1 ? 'question' : 'questions'}${topicHint}`);
  }
  return `[Earlier: ${parts.join('; ')}]`;
}

class TranscriptStore {
  constructor(maxTurns = DEFAULT_MAX_TURNS) {
    this.maxTurns = maxTurns;
    this.turns = [];
    this.summary = '';
  }

  push(turn) {
    this.turns.push(turn);
    if (this.turns.length > this.maxTurns) {
      const dropped = this.turns.splice(0, this.turns.length - this.maxTurns);
      this.summary = summarizeDroppedTurns(dropped);
    }
  }

  clear() {
    this.turns.splice(0, this.turns.length);
    this.summary = '';
  }
}

module.exports = { TranscriptStore, summarizeDroppedTurns, DEFAULT_MAX_TURNS };

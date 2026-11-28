/* Heuristics for detecting complete interviewer questions in live STT text. */
(function (root) {
  const BEHAVIORAL_PATTERNS = [
    /tell me about a time/i,
    /give me an example/i,
    /describe a (situation|time|project|challenge)/i,
    /walk me through/i,
    /can you (tell|describe|explain|share)/i,
    /what (was|were|is|are) your/i,
    /how (did|do|would) you/i,
    /why (did|do|are|should)/i,
    /what (did|do|would) you/i,
    /tell me about yourself/i,
    /tell me about your/i,
    /what.{1,30}(biggest|greatest|most|hardest|proudest)/i,
    /have you ever/i
  ];

  const QUESTION_STARTERS = /^(what|how|why|when|where|who|which|tell|describe|explain|can|could|would|should|have|did|do|is|are|was|were)/i;
  const QUESTION_ENDINGS = /(about that|for us|to us|with you|for you|about it|to share|you handle|you approach|your experience|your background)\s*$/i;

  function isLikelyCompleteQuestion(text) {
    const trimmed = (text || '').trim();
    if (trimmed.length < 12) return false;
    if (/\?$/.test(trimmed)) return true;
    if (BEHAVIORAL_PATTERNS.some((p) => p.test(trimmed))) return true;
    if (QUESTION_STARTERS.test(trimmed) && trimmed.length > 25) return true;
    if (QUESTION_ENDINGS.test(trimmed)) return true;
    return false;
  }

  function getQuestionConfidence(text) {
    const trimmed = (text || '').trim();
    if (trimmed.length < 8) return 'low';
    if (/\?$/.test(trimmed)) return 'high';
    if (isLikelyCompleteQuestion(trimmed)) return 'medium';
    if (trimmed.length > 20) return 'accumulating';
    return 'low';
  }

  const api = { isLikelyCompleteQuestion, getQuestionConfidence };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CueQuestionDetector = api;
})(typeof window !== 'undefined' ? window : globalThis);

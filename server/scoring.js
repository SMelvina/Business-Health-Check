// Pure scoring engine. Bands, scale and minimum-answer rule come from the question bank.
const isValid = v => Number.isInteger(v) && v >= 1 && v <= 5;

function classify(pct, bands) {
  let b = bands[0];
  for (const x of bands) if (pct >= x.min) b = x; // unrounded; each band starts at its lower bound
  return b;
}

function scoreDimension(vals, bank) {
  const valid = vals.filter(isValid);
  if (valid.length < bank.minValid) return { scored: false, validCount: valid.length, pct: null, band: null };
  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
  const pct = ((mean - 1) / 4) * 100;
  return { scored: true, validCount: valid.length, pct, band: classify(pct, bank.bands) };
}

function validate(r, bank) {
  const n = bank.dimensions.reduce((a, d) => a + d.questions.length, 0);
  if (!Array.isArray(r) || r.length !== n) return 'Responses are incomplete.';
  if (!r.every(v => isValid(v) || v === 'NA')) return 'Responses contain an invalid answer.';
  return null;
}

function scoreAssessment(r, bank) {
  let o = 0;
  const dimensions = bank.dimensions.map(d => {
    const vals = r.slice(o, o + d.questions.length);
    const s = scoreDimension(vals, bank);
    const lowest = vals.map((value, k) => ({ n: o + k + 1, text: d.questions[k], value }))
      .filter(q => isValid(q.value) && q.value <= 3).sort((a, b) => a.value - b.value).slice(0, 2);
    o += d.questions.length;
    return { id: d.id, name: d.name, guide: d.guide, ...s, lowest };
  });
  const scored = dimensions.filter(d => d.scored);
  const priority = [...scored].sort((a, b) => a.pct - b.pct).slice(0, 3).map(d => d.id);
  const strengths = [...scored].sort((a, b) => b.pct - a.pct).filter(d => !priority.includes(d.id)).slice(0, 2).map(d => d.id);
  return { version: bank.version, minValid: bank.minValid, dimensions, priority, strengths }; // deliberately no overall score
}

module.exports = { isValid, classify, scoreDimension, validate, scoreAssessment };

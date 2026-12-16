const crypto = require('crypto');
const bank = require('../data/questionBank.json');
const { validate, scoreAssessment } = require('../server/scoring');

module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  res.setHeader('Cache-Control', 'no-store');
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const err = validate(body.responses, bank);
    if (err) return res.status(400).json({ error: err });
    const id = crypto.randomBytes(16).toString('hex');
    const result = scoreAssessment(body.responses, bank);
    res.status(200).json({ id, result });
  } catch {
    res.status(400).json({ error: 'Invalid request.' });
  }
};

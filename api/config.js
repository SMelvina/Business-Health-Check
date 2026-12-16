const bank = require('../data/questionBank.json');

module.exports = (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    scale: bank.scale,
    dimensions: bank.dimensions.map(({ id, name, guide, questions }) => ({ id, name, guide, questions }))
  });
};

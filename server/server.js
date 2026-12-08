const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const bank = require('../data/questionBank.json');
const { validate, scoreAssessment } = require('./scoring');
const PUB = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const results = new Map(); // session-only: held in memory, cleared on restart

const send = (res, code, obj) => {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/api/config') {
    // Questions and scale only. Bands and scoring rules never leave the server.
    return send(res, 200, {
      scale: bank.scale,
      dimensions: bank.dimensions.map(({ id, name, guide, questions }) => ({ id, name, guide, questions }))
    });
  }
  if (req.method === 'POST' && url.pathname === '/api/submit') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 20000) req.destroy(); });
    req.on('end', () => {
      try {
        const { responses } = JSON.parse(body);
        const err = validate(responses, bank);
        if (err) return send(res, 400, { error: err });
        const id = crypto.randomBytes(16).toString('hex');
        results.set(id, scoreAssessment(responses, bank));
        send(res, 200, { id });
      } catch { send(res, 400, { error: 'Invalid request.' }); }
    });
    return;
  }
  const m = url.pathname.match(/^\/api\/results\/([a-f0-9]{32})$/);
  if (req.method === 'GET' && m) {
    const r = results.get(m[1]);
    return r ? send(res, 200, r) : send(res, 404, { error: 'Results not available.' });
  }
  if (url.pathname.startsWith('/api/')) return send(res, 404, { error: 'Not found.' });
  const file = path.join(PUB, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (e, data) => {
    if (e) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

if (require.main === module) server.listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
module.exports = { server };

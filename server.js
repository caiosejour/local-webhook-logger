const express = require('express');
const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.text({ type: '*/*', limit: '10mb' }));

const clients = new Set();
const history = [];

function broadcast(event) {
  history.push(event);
  if (history.length > 200) history.shift();
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of clients) res.write(data);
}

app.get('/', (req, res) => {
  res.type('html').send(`<!doctype html>
<html lang="pt-br">
<head>
<meta charset="utf-8" />
<title>Webhook Inspector</title>
<style>
  body { font-family: ui-monospace, Menlo, monospace; background:#0b0e14; color:#d6deeb; margin:0; padding:16px; }
  h1 { font-size:14px; margin:0 0 12px; color:#7fdbca; }
  .meta { color:#8b9bb4; font-size:12px; }
  .evt { background:#11151c; border:1px solid #1f2630; border-radius:8px; padding:12px; margin-bottom:12px; }
  .hdr { color:#82aaff; font-size:12px; margin-bottom:6px; word-break:break-all; }
  pre { margin:0; white-space:pre-wrap; word-break:break-word; font-size:12px; }
  .k { color:#c792ea; }
  .v { color:#ecc48d; }
  button { background:#1f2630; color:#d6deeb; border:1px solid #2d3645; padding:4px 10px; border-radius:6px; cursor:pointer; }
</style>
</head>
<body>
<h1>Webhook Inspector <span class="meta" id="status">conectando...</span> <button onclick="document.getElementById('list').innerHTML=''">limpar</button></h1>
<div id="list"></div>
<script>
const list = document.getElementById('list');
const status = document.getElementById('status');
function render(e) {
  const el = document.createElement('div');
  el.className = 'evt';
  el.innerHTML = '<div class="hdr">' +
    '<span class="k">' + e.method + '</span> ' +
    '<span class="v">' + e.path + '</span> ' +
    '<span class="meta">' + new Date(e.ts).toLocaleTimeString() + ' · ' + e.ip + '</span></div>' +
    '<pre><span class="k">headers:</span> ' + JSON.stringify(e.headers, null, 2) + '</pre>' +
    '<pre><span class="k">query:</span> ' + JSON.stringify(e.query, null, 2) + '</pre>' +
    '<pre><span class="k">body:</span> ' + (typeof e.body === 'string' ? e.body : JSON.stringify(e.body, null, 2)) + '</pre>';
  list.prepend(el);
}
const es = new EventSource('/stream');
es.onopen = () => status.textContent = 'conectado';
es.onerror = () => status.textContent = 'desconectado';
es.onmessage = ev => render(JSON.parse(ev.data));
fetch('/history').then(r => r.json()).then(arr => arr.forEach(render));
</script>
</body>
</html>`);
});

app.get('/stream', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.flushHeaders();
  clients.add(res);
  req.on('close', () => clients.delete(res));
});

app.get('/history', (req, res) => res.json(history));

app.all(/^\/webhooks\/.*/, (req, res) => {
  const event = {
    ts: Date.now(),
    method: req.method,
    path: req.originalUrl,
    ip: req.ip,
    headers: req.headers,
    query: req.query,
    body: req.body,
  };
  console.log('[webhook]', event.method, event.path);
  console.dir(event.body, { depth: null });
  broadcast(event);
  res.json({ ok: true });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Webhook Inspector http://localhost:${PORT}`));

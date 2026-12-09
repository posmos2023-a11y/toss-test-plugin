// 토스 POS 테스트 중계 서버 (외부 패키지 없음)
//  - POST /push  {title, price}  : Python 앱이 상품을 넣는다
//  - GET  /poll                  : POS 플러그인이 쌓인 상품을 가져간다(가져가면 비워짐)
//  - GET  /health                : 상태 확인
import http from 'node:http';

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const TOKEN = process.env.TOKEN || 'test1234'; // 간단한 시험용 토큰

let queue = [];
let seq = 0;

function send(res, code, obj) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(JSON.stringify(obj));
}

function authed(req, url) {
  const h = req.headers.authorization || '';
  return h === `Bearer ${TOKEN}` || url.searchParams.get('token') === TOKEN;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (url.pathname === '/' || url.pathname === '/health') {
    return send(res, 200, { ok: true, waiting: queue.length });
  }
  if (!authed(req, url)) return send(res, 401, { ok: false, error: 'bad token' });

  if (req.method === 'POST' && url.pathname === '/push') {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 10000) req.destroy(); });
    req.on('end', () => {
      try {
        const j = JSON.parse(body || '{}');
        const title = String(j.title || '테스트상품').slice(0, 40);
        const price = Math.max(0, Math.round(Number(j.price ?? 1000)));
        const taxFree = j.taxFree === true;
        const item = { id: ++seq, title, price, taxFree, at: new Date().toISOString() };
        queue.push(item);
        if (queue.length > 100) queue = queue.slice(-100);
        console.log('push', item);
        send(res, 200, { ok: true, item });
      } catch {
        send(res, 400, { ok: false, error: 'bad json' });
      }
    });
    return;
  }
  if (req.method === 'GET' && url.pathname === '/poll') {
    const items = queue;
    queue = [];
    if (items.length) console.log('poll ->', items.length);
    return send(res, 200, { ok: true, items });
  }
  send(res, 404, { ok: false, error: 'not found' });
});

server.listen(PORT, HOST, () => console.log(`listening http://${HOST}:${PORT}`));

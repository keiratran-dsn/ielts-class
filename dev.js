/* Chạy trên máy: npm run dev. Dữ liệu nằm trong .data/, không đụng tới dữ liệu thật. */
import http from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

process.env.TEACHER_KEY ||= 'co-giao-chay-thu-tren-may'; process.env.STUDENT_KEY ||= 'hoc-tro-chay-thu-tren-may';
const { LOCAL } = await import('./lib/store.js');
const PORT = Number(process.env.PORT || 3000), PUBLIC = path.resolve('public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const { headers } = JSON.parse(await readFile('vercel.json', 'utf8'));

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`); let r;
  try {
    const chunks = []; for await (const c of req) chunks.push(c); const data = Buffer.concat(chunks);
    const api = url.pathname.startsWith('/vao/') ? 'enter' : /^\/api\/(\w+)$/.exec(url.pathname)?.[1];
    if (api) {
      const fn = (await import(`./api/${api}.js`))[req.method];
      r = fn ? await fn(new Request(url, { method: req.method, headers: req.headers, body: data.length ? data : undefined })) : new Response(null, { status: 405 });
    } else if (url.pathname.startsWith('/local/')) {
      const file = path.join(LOCAL, encodeURIComponent(decodeURIComponent(url.pathname.slice(7))));
      if (req.method === 'PUT') { await mkdir(LOCAL, { recursive: true }); await writeFile(file, data); r = new Response('{}'); } else r = new Response(await readFile(file));
    } else {
      const file = path.join(PUBLIC, path.normalize(url.pathname === '/' ? '/index.html' : url.pathname));
      r = new Response(await readFile(file), { headers: { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' } });
    }
  } catch (e) { if (e.code !== 'ENOENT') console.error(e); r = new Response('Không tìm thấy', { status: e.code === 'ENOENT' ? 404 : 500 }); }
  for (const h of headers[0].headers) r.headers.set(h.key, h.value);
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(PORT, () => console.log(`Cô giáo:  http://localhost:${PORT}/vao/${process.env.TEACHER_KEY}\nHọc trò:  http://localhost:${PORT}/vao/${process.env.STUDENT_KEY}`));

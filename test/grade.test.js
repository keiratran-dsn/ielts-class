import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

process.env.LOCAL_DATA = await mkdtemp(path.join(tmpdir(), 'cham-')); process.env.TEACHER_KEY = 't'.repeat(32); process.env.STUDENT_KEY = 's'.repeat(32); process.env.GRADE_LIMIT = '2';
const { POST } = await import('../api/grade.js');
const essay = 'The line graph show how people go to work in a city. '.repeat(5), ok = { bands: [6, 6, 5, 5], comments: ['a', 'b', 'c', 'd'], good: ['x'], fixes: [{ from: 'graph show', to: 'graph shows', why: 'y' }, { from: 1 }], next: ['z'] };
const ask = (data, who = 's', oidc = 'tok') => POST(new Request('http://localhost/api/grade', { method: 'POST', headers: { cookie: `lop=${who.repeat(32)}`, ...(oidc ? { 'x-vercel-oidc-token': oidc } : {}) }, body: JSON.stringify(data) }));
let sent, reply; globalThis.fetch = async (url, o) => { sent = { url, o, body: JSON.parse(o.body) }; return reply; };
const good = () => new Response(JSON.stringify({ content: [{ type: 'text', text: `\`\`\`json\n${JSON.stringify(ok)}\n\`\`\`` }] }));

test('chấm bài: chỉ học trò, đề lấy từ bộ đề, lỗi không mất lượt, hết lượt thì dừng', async () => {
  assert.equal((await ask({ id: 'w1-di-lam', text: essay }, 't')).status, 403); assert.equal((await ask({ id: 's1-que-quan', text: essay })).status, 400); assert.equal((await ask({ id: 'w1-di-lam', text: 'ngắn quá' })).status, 400); assert.equal(sent, undefined);
  for (let i = 0; i < 3; i++) { reply = new Response('{"error":"add a credit card"}', { status: 403 }); const r = await ask({ id: 'w1-di-lam', text: essay }); assert.equal(r.status, 503); assert.match((await r.json()).error, /chưa được bật/); }
  reply = new Response(JSON.stringify({ content: [{ type: 'text', text: 'xin lỗi' }] })); assert.equal((await ask({ id: 'w1-di-lam', text: essay })).status, 503);
  reply = good(); const g = (await (await ask({ id: 'w1-di-lam', text: essay })).json()).grade;
  assert.equal(g.overall, 5.5); assert.equal(g.fixes.length, 1); assert.equal(sent.o.headers.Authorization, 'Bearer tok'); assert.match(sent.body.messages[0].content, /Public transport/);
  reply = good(); assert.equal((await ask({ id: 'w2-rac-thai', text: essay })).status, 200); reply = good(); assert.equal((await ask({ id: 'w2-rac-thai', text: essay })).status, 429);
});

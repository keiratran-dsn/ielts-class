import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

const dir = mkdtempSync(path.join(tmpdir(), 'lop-')), PORT = 3988, U = `http://localhost:${PORT}`, KEY = { t: 'khoa-cua-co-giao-1234567', s: 'khoa-cua-hoc-tro-1234567' }; let proc;
before(async () => {
  proc = spawn(process.execPath, ['dev.js'], { env: { ...process.env, PORT, LOCAL_DATA: dir, TEACHER_KEY: KEY.t, STUDENT_KEY: KEY.s, SEED: JSON.stringify({ members: { student: { name: 'An' } }, class: { name: 'Lớp thử' } }), BLOB_READ_WRITE_TOKEN: '', BLOB_STORE_ID: '', CLASS_CODE: 'Hoa Tulip 27' }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((r) => proc.stdout.once('data', r));
});
after(() => { proc.kill(); rmSync(dir, { recursive: true, force: true }); });
const enter = async (key) => { const r = await fetch(`${U}/vao/${key}`, { redirect: 'manual' }); return { to: r.headers.get('location'), cookie: r.headers.get('set-cookie')?.split(';')[0], raw: r.headers.get('set-cookie') }; };
const api = async (cookie, url, data, headers = {}) => { const r = await fetch(U + url, { method: data ? 'POST' : 'GET', redirect: 'manual', headers: { cookie: cookie || '', ...headers }, body: data && JSON.stringify(data) }); return { status: r.status, headers: r.headers, data: await r.json().catch(() => null) }; };
const lesson = (id, title) => ({ op: 'set', path: `lessons/${id}`, data: { title, date: '2027-01-12', start: '19:00', end: '20:00' } });

test('chỉ có link mới vào được', async () => {
  assert.equal((await api('', '/api/state')).status, 401); assert.equal((await enter('sai-be-bet-sai-be-bet-sai')).to, '/#link-sai'); assert.equal((await api('lop=sai-be-bet-sai-be-bet-sai', '/api/state')).status, 401);
  const t = await enter(KEY.t); assert.equal(t.to, '/'); assert.match(t.raw, /HttpOnly; SameSite=Lax/); const r = await api(t.cookie, '/api/state'); assert.equal(r.data.role, 'teacher'); assert.equal(r.data.members[0].name, 'An'); assert.equal(r.data.keys, undefined);
  assert.equal((await api((await enter(KEY.s)).cookie, '/api/state')).data.role, 'student');
  assert.equal((await api(t.cookie, '/api/state', { ops: [] }, { origin: 'https://xau.example' })).status, 403);
});
test('ghi cùng lúc không mất dữ liệu', async () => {
  const t = (await enter(KEY.t)).cookie, s = (await enter(KEY.s)).cookie, ids = 'bcdefg'.split('').map((c) => 'aaaaaaaaaaa' + c);
  const rs = await Promise.all(ids.map((id, i) => api(i % 2 ? t : s, '/api/state', { ops: [lesson(id, id)] }))); assert.deepEqual(rs.map((r) => r.status), ids.map(() => 200)); assert.equal((await api(t, '/api/state')).data.lessons.length, 6);
});
test('file: tải lên, chỉ mở được khi đã gắn, tự dọn khi bỏ', async () => {
  const t = (await enter(KEY.t)).cookie, { data: f } = await api(t, '/api/upload', { name: 'Bài số 1/../x.pdf', size: 2 }); assert.match(f.id, /^files\/[a-f0-9]{24}\/[^/]+$/);
  assert.equal((await fetch(U + f.url, { method: 'PUT', body: 'hi' })).status, 200); const url = `/api/file?id=${encodeURIComponent(f.id)}`; assert.equal((await api(t, url)).status, 404);
  const put = (files) => api(t, '/api/state', { ops: [{ op: 'update', path: 'lessons/aaaaaaaaaaab', data: { files } }] }); assert.equal((await put([{ id: f.id, name: 'x.pdf', type: 'application/pdf', size: 2 }])).status, 200);
  assert.equal((await api(t, url)).status, 302); assert.equal((await api('', url)).status, 401); await put([]); assert.equal(readdirSync(dir).length, 1); assert.equal((await api(t, '/api/upload', { name: 'x', size: 60e6 })).status, 400);
});
test('đổi link: link cũ hết hiệu lực', async () => {
  const t = (await enter(KEY.t)).cookie, s = (await enter(KEY.s)).cookie; assert.equal((await api(s, '/api/link', { role: 'teacher' })).status, 403);
  const { data } = await api(t, '/api/link', { role: 'student' }); assert.equal((await api(s, '/api/state')).status, 401); assert.equal((await enter(KEY.s)).to, '/#link-sai');
  assert.equal((await api((await enter(data.path.slice(5))).cookie, '/api/state')).data.role, 'student'); assert.equal((await api(t, '/api/state')).status, 200);
});

test('chọn vai: cần đúng mã lớp, không giả được cookie', async () => {
  assert.equal((await api('', '/api/state')).data.entry, 'code'); assert.equal((await api('', '/api/choose', { role: 'teacher', code: 'sai' })).status, 403); assert.equal((await api('', '/api/choose', { role: 'admin', code: 'hoa tulip 27' })).status, 400);
  const r = await api('', '/api/choose', { role: 'student', code: ' hoa tulip 27 ' }), c = r.headers.get('set-cookie').split(';')[0]; assert.equal((await api(c, '/api/state')).data.role, 'student');
  assert.equal((await api(c.replace('student', 'teacher'), '/api/state')).status, 401); assert.match((await api(c, '/api/choose', { role: null })).headers.get('set-cookie'), /Max-Age=0/);
});

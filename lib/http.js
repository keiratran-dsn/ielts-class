import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { Bad, ROLES, apply, emptyState, fileIds } from './class.js';
import { Conflict, read, removeFiles, write } from './store.js';

export const hash = (s) => createHash('sha256').update(String(s)).digest('hex');
const same = (a, b) => !!a && !!b && timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
const COOKIE = 'lop';
export const cookie = (key, request) => `${COOKIE}=${key}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${key ? 34560000 : 0}${new URL(request.url).hostname === 'localhost' ? '' : '; Secure'}`;

/* Lần đầu chưa có dữ liệu: bắt đầu từ SEED (nếu có) hoặc lớp trống */
export async function load() {
  const r = await read(); if (r) return r;
  return { state: { ...emptyState(), ...(process.env.SEED ? JSON.parse(process.env.SEED) : {}) }, etag: null };
}
/* Cho chọn vai ở màn hình đầu: CLASS_CODE là phải nhập mã lớp một lần, OPEN_ENTRY=1 là ai mở trang cũng vào được,
   không đặt cả hai thì chỉ vào được bằng link riêng */
const code = () => (process.env.CLASS_CODE || '').trim().toLowerCase();
export const entry = () => (process.env.TEACHER_KEY ? (code() ? 'code' : process.env.OPEN_ENTRY === '1' ? 'open' : null) : null);
export const codeOk = (v) => entry() === 'open' || (!!code() && same(String(v ?? '').trim().toLowerCase(), code()));
export const chosen = (role) => `${role}-${createHmac('sha256', process.env.TEACHER_KEY).update(`${role}:${code()}`).digest('base64url')}`; // đổi mã lớp thì mọi máy phải nhập lại
/* Mã trong link: bản đã đổi nằm trong dữ liệu lớp, chưa đổi lần nào thì theo biến môi trường */
export function roleOf(state, key) {
  if (!key) return null;
  const pick = entry() && ROLES.find((r) => same(key, chosen(r))); if (pick) return pick;
  return ROLES.find((r) => same(hash(key), state.keys[r] || (process.env[`${r.toUpperCase()}_KEY`] && hash(process.env[`${r.toUpperCase()}_KEY`])))) || null;
}
export async function session(request) {
  const key = new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]{20,100})`).exec(request.headers.get('cookie') || '')?.[1];
  if (!key) throw new Bad('Cần mở bằng link riêng của bạn.', 401);
  const r = await load(), role = roleOf(r.state, key);
  if (!role) throw new Bad('Link của bạn đã được đổi. Xin link mới nhé.', 401);
  return { ...r, role };
}
export async function body(request) {
  const origin = request.headers.get('origin'), host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (origin && new URL(origin).host !== host) throw new Bad('Yêu cầu không hợp lệ.', 403);
  const raw = await request.text(); if (raw.length > 3_000_000) throw new Bad('Nội dung quá dài.', 413);
  try { return JSON.parse(raw); } catch { throw new Bad('Yêu cầu không hợp lệ.'); }
}
/* Đọc, sửa, ghi; nếu người kia vừa ghi trước thì đọc lại và làm lại trên bản mới */
export async function change(request, fn) {
  for (let i = 0; ; i++) {
    const { state, etag, role } = await session(request), next = fn(state, role);
    try { await write(next, etag); } catch (e) { if (e instanceof Conflict && i < 5) { await new Promise((r) => setTimeout(r, 80 + Math.random() * 200)); continue; } throw e; }
    const kept = fileIds(next); await removeFiles([...fileIds(state)].filter((id) => !kept.has(id)));
    return { state: next, role };
  }
}
export const nowVN = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' }).format(new Date()).replace(' ', 'T');
export const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
export const handle = (fn) => async (request) => {
  try { return await fn(request); } catch (e) {
    if (e instanceof Bad) return json({ error: e.message, ...(e.status === 401 ? { entry: entry() } : {}) }, e.status);
    console.error(e); return json({ error: 'Máy chủ gặp lỗi. Thử lại sau nhé.' }, 500);
  }
};
export { apply };

import { randomBytes } from 'node:crypto';
import { Bad, ROLES } from '../lib/class.js';
import { body, change, cookie, handle, hash, json } from '../lib/http.js';

/* Đổi link khi bị lộ: link cũ và mọi máy đang dùng link cũ hết hiệu lực ngay */
export const POST = handle(async (request) => {
  const target = (await body(request)).role; if (!ROLES.includes(target)) throw new Bad('Yêu cầu không hợp lệ.');
  const key = randomBytes(24).toString('base64url');
  const { role } = await change(request, (s, r) => {
    if (r !== 'teacher' && r !== target) throw new Bad('Chỉ cô giáo đổi được link này.', 403);
    return { ...s, rev: s.rev + 1, keys: { ...s.keys, [target]: hash(key) } };
  });
  return json({ path: `/vao/${key}` }, 200, role === target ? { 'Set-Cookie': cookie(key, request) } : {});
});

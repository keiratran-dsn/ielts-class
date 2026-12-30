import { Bad, ROLES } from '../lib/class.js';
import { body, chosen, codeOk, cookie, entry, handle, json } from '../lib/http.js';

/* Màn hình đầu: chọn vai để vào lớp; không gửi vai thì thoát để chọn lại */
export const POST = handle(async (request) => {
  const { role, code } = await body(request);
  if (role === null) return json({ ok: true }, 200, { 'Set-Cookie': cookie('', request) });
  if (!entry() || !ROLES.includes(role)) throw new Bad('Yêu cầu không hợp lệ.');
  if (!codeOk(code)) { await new Promise((r) => setTimeout(r, 1000)); throw new Bad('Mã lớp chưa đúng.', 403); }
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(chosen(role), request) });
});

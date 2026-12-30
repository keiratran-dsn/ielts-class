import { cookie, handle, load, roleOf } from '../lib/http.js';

/* /vao/<mã>: nhớ người dùng bằng cookie rồi vào trang chính, để mã không nằm lại trên thanh địa chỉ */
export const GET = handle(async (request) => {
  const url = new URL(request.url), key = url.searchParams.get('key') || url.pathname.split('/').pop();
  const ok = roleOf((await load()).state, key);
  return new Response(null, { status: 302, headers: { Location: ok ? '/' : '/#link-sai', 'Cache-Control': 'no-store', ...(ok ? { 'Set-Cookie': cookie(key, request) } : {}) } });
});

/* Chấm bài luyện Writing bằng AI qua Vercel AI Gateway (xác thực bằng OIDC của project, không cần khóa).
   Đề lấy từ bộ đề theo mã, nên đường dẫn này không dùng được để hỏi AI việc khác. */
import { Bad } from '../lib/class.js';
import { body, change, handle, json, nowVN } from '../lib/http.js';
import '../public/practice.js';

const { PRACTICE, gradePrompt, readGrade, countWords } = globalThis.LUYEN;
const LIMIT = Number(process.env.GRADE_LIMIT || 10), MODEL = process.env.GRADE_MODEL || 'anthropic/claude-sonnet-5.6';
const count = (request, by) => change(request, (s, role) => {
  if (role !== 'student') throw new Bad('Phần chấm bài luyện tập dành cho học trò.', 403);
  const day = nowVN().slice(0, 10), n = s.graded?.day === day ? s.graded.n : 0;
  if (by > 0 && n >= LIMIT) throw new Bad(`Hôm nay đã chấm đủ ${LIMIT} lượt. Mai chấm tiếp nhé.`, 429);
  return { ...s, graded: { day, n: Math.max(0, n + by) } };
});

export const POST = handle(async (request) => {
  const { id, text } = await body(request), p = PRACTICE.find((x) => x.id === id && x.part[0] === 'w');
  if (!p || typeof text !== 'string') throw new Bad('Yêu cầu không hợp lệ.');
  if (countWords(text) < 30) throw new Bad('Viết ít nhất 30 từ rồi hãy chấm nhé.');
  if (text.length > 8000) throw new Bad('Bài dài quá, tối đa 8.000 ký tự.');
  await count(request, 1);
  const key = process.env.AI_GATEWAY_API_KEY || request.headers.get('x-vercel-oidc-token') || process.env.VERCEL_OIDC_TOKEN;
  try {
    if (!key) throw new Bad('Chấm tự động chưa được bật trên trang này.', 503);
    const r = await fetch('https://ai-gateway.vercel.sh/v1/messages', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 6000, messages: [{ role: 'user', content: gradePrompt(p, text) }] }), signal: AbortSignal.timeout(80e3),
    });
    if (!r.ok) {
      const why = (await r.text()).slice(0, 300); console.error('AI Gateway', r.status, why);
      throw new Bad([401, 402, 403].includes(r.status) ? 'Chấm tự động chưa được bật trên trang này.' : 'AI đang bận. Đợi một lát rồi chấm lại nhé.', 503);
    }
    const d = await r.json(); return json({ grade: readGrade((d.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('')) });
  } catch (e) {
    await count(request, -1).catch(() => {}); // chấm không thành thì không tính lượt
    if (e instanceof Bad) throw e; console.error(e); throw new Bad('Chưa chấm được bài này. Thử lại nhé.', 503);
  }
});

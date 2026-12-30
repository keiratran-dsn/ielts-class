/* Luật của lớp: ai xem được gì, ai sửa được gì. Không phụ thuộc mạng hay kho dữ liệu, nên test trực tiếp được. */
export class Bad extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
export const ROLES = ['teacher', 'student'];
export const MAX_FILE = 50 * 1024 * 1024;
export const emptyState = () => ({ rev: 0, class: {}, members: {}, lessons: {}, homework: {}, submissions: {}, keys: {} });

const own = (o, k) => (Object.hasOwn(o, k) ? o[k] : undefined);
export const KINDS = ['speaking', 'listening', 'writing', 'reading'];
const ID = /^[a-z0-9]{12,16}$/;
function text(v, label, max, required = true) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (required && !s) throw new Bad(`Thiếu ${label}.`);
  if (s.length > max) throw new Bad(`${label[0].toUpperCase()}${label.slice(1)} dài quá ${max} ký tự.`);
  return s;
}
const isDate = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
const isTime = (s) => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const isStamp = (s) => typeof s === 'string' && s.length === 16 && s[10] === 'T' && isDate(s.slice(0, 10)) && isTime(s.slice(11));
function files(v) {
  if (!Array.isArray(v)) return [];
  if (v.length > 30) throw new Bad('Tối đa 30 file mỗi mục.');
  return v.map((f) => {
    if (typeof f?.id !== 'string' || !/^files\/[a-z0-9]{24}\/[^/]{1,200}$/.test(f.id)) throw new Bad('File không hợp lệ.');
    return { id: f.id, name: text(f.name, 'tên file', 200), type: typeof f.type === 'string' ? f.type.slice(0, 100) : '', size: Number.isFinite(f.size) ? f.size : 0 };
  });
}

function lesson(data, old, role, now) {
  const l = { title: '', date: '', start: '', end: '', place: '', cancelled: false, kinds: [], kindOther: '', content: '', files: [], ...old };
  const before = JSON.stringify([l.title, l.date, l.start, l.end, l.place, l.cancelled]);
  if ('title' in data) l.title = text(data.title, 'tên buổi học', 200);
  if ('place' in data) l.place = text(data.place, 'địa điểm', 500, false);
  for (const k of ['date', 'start', 'end']) if (k in data) l[k] = data[k];
  if ('cancelled' in data) l.cancelled = !!data.cancelled;
  if (role === 'teacher') { // nội dung bài và tài liệu do cô soạn
    if ('kinds' in data) l.kinds = KINDS.filter((k) => Array.isArray(data.kinds) && data.kinds.includes(k));
    if ('kindOther' in data) l.kindOther = text(data.kindOther, 'loại bài học khác', 40, false);
    if ('content' in data) l.content = text(data.content, 'nội dung bài học', 50000, false);
    if ('files' in data) l.files = files(data.files);
  }
  if (!l.title) throw new Bad('Thiếu tên buổi học.');
  if (!isDate(l.date)) throw new Bad('Ngày học không hợp lệ.');
  if (!isTime(l.start) || !isTime(l.end) || l.end <= l.start) throw new Bad('Giờ kết thúc phải sau giờ bắt đầu.');
  if (before !== JSON.stringify([l.title, l.date, l.start, l.end, l.place, l.cancelled])) Object.assign(l, { by: role, at: now });
  return l;
}

function homework(data, old) {
  const d = { instructions: '', lesson: '', questions: [], files: [], ...old, ...data };
  if (!isStamp(d.due)) throw new Bad('Hạn nộp không hợp lệ.');
  if (!Array.isArray(d.questions) || d.questions.length > 100) throw new Bad('Tối đa 100 câu hỏi mỗi bài.');
  const seen = new Set();
  return {
    title: text(d.title, 'tên bài tập', 200), due: d.due, lesson: ID.test(d.lesson) ? d.lesson : '',
    instructions: text(d.instructions, 'hướng dẫn', 20000, false), files: files(d.files),
    questions: d.questions.map((x, i) => {
      const n = `câu ${i + 1}`;
      if (!ID.test(x?.id) || seen.has(x.id)) throw new Bad(`Câu hỏi ${i + 1} không hợp lệ.`);
      seen.add(x.id); const q = { id: x.id, type: x.type, prompt: text(x.prompt, `đề bài ${n}`, 5000) };
      if (x.type === 'essay') return q;
      if (x.type === 'fill') return { ...q, answer: text(x.answer, `đáp án ${n}`, 500) };
      if (x.type !== 'choice') throw new Bad(`Câu hỏi ${i + 1} không hợp lệ.`);
      const options = (Array.isArray(x.options) ? x.options : []).map((o) => text(o, `lựa chọn của ${n}`, 500));
      if (options.length < 2 || options.length > 8) throw new Bad(`Câu ${i + 1}: cần từ 2 đến 8 lựa chọn.`);
      if (!Number.isInteger(x.answer) || x.answer < 0 || x.answer >= options.length) throw new Bad(`Câu ${i + 1}: chưa chọn đáp án đúng.`);
      return { ...q, options, answer: x.answer };
    }),
  };
}

const norm = (s) => String(s ?? '').normalize('NFC').toLowerCase().replace(/[‘’ʼ`]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().replace(/[.!?,;]+$/, '').trim();
/* true/false cho câu tự chấm, bỏ qua câu tự luận */
export function marks(questions, answers) {
  const out = {};
  for (const x of questions) {
    if (x.type === 'choice') out[x.id] = answers[x.id] === x.answer;
    if (x.type === 'fill') out[x.id] = norm(answers[x.id]) !== '' && x.answer.split('|').some((a) => norm(a) === norm(answers[x.id]));
  }
  return out;
}

function studentWork(data, old, h, now) {
  if (old && old.status !== 'draft') throw new Bad('Bài đã nộp rồi. Muốn sửa, nhờ cô trả bài lại.', 409);
  const s = { hw: h.id, mid: 'student', status: 'draft', answers: {}, link: '', files: [], late: false, score: null, feedback: '', comments: {}, ...old };
  if ('answers' in data) {
    s.answers = {};
    for (const x of h.questions) {
      const a = own(data.answers ?? {}, x.id);
      if (x.type === 'choice' ? Number.isInteger(a) && a >= 0 && a < x.options.length : typeof a === 'string') s.answers[x.id] = typeof a === 'string' ? a.slice(0, 20000) : a;
    }
  }
  if ('link' in data) s.link = text(data.link, 'link bài làm', 1000, false);
  if ('files' in data) s.files = files(data.files);
  if (data.status !== 'submitted') return s;
  const extra = s.files.length || s.link, m = Object.values(marks(h.questions, s.answers));
  if (!extra && !Object.values(s.answers).some((a) => a !== '')) throw new Bad('Bài còn trống. Trả lời ít nhất một câu hoặc đính kèm bài làm nhé.');
  // Chỉ gồm trắc nghiệm và điền từ, không kèm file hay link: có điểm ngay
  const auto = h.questions.length > 0 && m.length === h.questions.length && !extra;
  return { ...s, status: auto ? 'graded' : 'submitted', submittedAt: now, late: now > h.due, score: auto ? Math.round((m.filter(Boolean).length / m.length) * 100) / 10 : null };
}
function gradeWork(data, old, h) {
  if (!old || old.status === 'draft') throw new Bad('Trò chưa nộp bài này.', 409);
  const s = { ...old };
  if ('feedback' in data) s.feedback = text(data.feedback, 'nhận xét', 10000, false);
  if ('comments' in data) { s.comments = {}; for (const x of h.questions) { const c = text(own(data.comments ?? {}, x.id), 'nhận xét', 5000, false); if (c) s.comments[x.id] = c; } }
  if (data.status === 'draft') return { ...s, status: 'draft', score: null, late: false };
  if (typeof data.score !== 'number' || !(data.score >= 0 && data.score <= 10)) throw new Bad('Điểm phải từ 0 đến 10.');
  return { ...s, status: 'graded', score: Math.round(data.score * 100) / 100 };
}

/* Áp dụng một loạt thay đổi; sai một cái thì không đổi gì */
export function apply(state, role, ops, now) {
  if (!Array.isArray(ops) || !ops.length || ops.length > 60) throw new Bad('Yêu cầu không hợp lệ.');
  const s = structuredClone(state), no = () => { throw new Bad(role === 'student' ? 'Việc này chỉ cô giáo làm được.' : 'Việc này chỉ học trò làm được.', 403); };
  for (const op of ops) {
    const [kind, id, more] = String(op?.path).split('/'), remove = op?.op === 'delete';
    if (more !== undefined || !['set', 'update', 'delete'].includes(op?.op) || (!remove && (typeof op.data !== 'object' || !op.data))) throw new Bad('Yêu cầu không hợp lệ.');
    const data = op.data;
    if (kind === 'class' && id === 'info' && !remove) s.class = { name: text(data.name, 'tên lớp', 80) };
    else if (kind === 'members' && ROLES.includes(id) && !remove) { if (id !== role) no(); s.members[id] = { name: text(data.name, 'tên', 80) }; }
    else if (kind === 'lessons' && ID.test(id)) {
      const old = own(s.lessons, id);
      if (!old && op.op !== 'set') throw new Bad('Buổi học này không còn nữa.', 404);
      if (!remove) { if (!old && Object.keys(s.lessons).length >= 2000) throw new Bad('Lịch đã quá nhiều buổi. Xóa bớt buổi cũ nhé.'); s.lessons[id] = lesson(data, old, role, now); }
      else { if (role === 'student' && (old.content || old.files.length || Object.values(s.homework).some((h) => h.lesson === id))) throw new Bad('Buổi này đã có bài nên chỉ cô xóa được. Bạn đánh dấu nghỉ nhé.', 403); delete s.lessons[id]; }
    } else if (kind === 'homework' && ID.test(id)) {
      if (role !== 'teacher') no(); const old = own(s.homework, id);
      if (!old && op.op !== 'set') throw new Bad('Bài tập này không còn nữa.', 404);
      if (remove) { delete s.homework[id]; delete s.submissions[`${id}-student`]; } else s.homework[id] = homework(data, old);
    } else if (kind === 'submissions' && /^[a-z0-9]{12,16}-student$/.test(id) && !remove) {
      const hid = id.split('-')[0], h = own(s.homework, hid); if (!h) throw new Bad('Bài tập này không còn nữa.', 404);
      s.submissions[id] = role === 'student' ? studentWork(data, own(s.submissions, id), { ...h, id: hid }, now) : gradeWork(data, own(s.submissions, id), h);
    } else throw new Bad('Yêu cầu không hợp lệ.');
  }
  s.rev = state.rev + 1;
  if (JSON.stringify(s).length > 3_500_000) throw new Bad('Sổ lớp đã đầy. Xóa bớt bài cũ nhé.');
  return s;
}

/* Những gì mỗi người được thấy */
export function view(state, role) {
  const list = (o) => Object.entries(o).map(([id, d]) => ({ ...d, id }));
  return {
    rev: state.rev, class: state.class.name ? [{ id: 'info', name: state.class.name }] : [],
    members: list(state.members).map((m) => ({ ...m, role: m.id })), lessons: list(state.lessons),
    homework: list(state.homework).map((h) => (role === 'teacher' || own(state.submissions, `${h.id}-student`)?.status === 'graded' ? h : { ...h, questions: h.questions.map(({ answer, ...q }) => q) })), // không lộ đáp án trước khi có điểm
    submissions: list(state.submissions).map((s) => (role === 'teacher' && s.status === 'draft' ? { id: s.id, hw: s.hw, mid: s.mid, status: 'draft' } : s)), // bài đang làm dở là của riêng trò
  };
}
export const fileIds = (state) => new Set([...Object.values(state.lessons), ...Object.values(state.homework), ...Object.values(state.submissions)].flatMap((x) => (x.files || []).map((f) => f.id)));

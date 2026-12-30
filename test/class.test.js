import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, emptyState, fileIds, view } from '../lib/class.js';

const NOW = '2027-01-10T20:00', L = 'aaaaaaaaaaaa', H = 'bbbbbbbbbbbb', Q1 = 'cccccccccccc', Q2 = 'dddddddddddd', S = `${H}-student`;
const op = (o, path, data) => ({ op: o, path, data }), T = (s, ...o) => apply(s, 'teacher', o, NOW), P = (s, ...o) => apply(s, 'student', o, NOW), bad = (fn, re) => assert.throws(fn, re);
const lesson = { title: 'U1', date: '2027-01-12', start: '19:00', end: '20:30' }, file = { id: `files/${'a'.repeat(24)}/x.pdf`, name: 'x.pdf', type: 'application/pdf', size: 3 };
const hw = { title: 'BT', due: '2027-01-15T21:00', lesson: L, questions: [{ id: Q1, type: 'choice', prompt: 'a', options: ['1', '2'], answer: 1 }, { id: Q2, type: 'fill', prompt: 'b', answer: "don't | do not" }] };
const base = () => T(emptyState(), op('set', `lessons/${L}`, { ...lesson, content: 'bài', files: [file] }), op('set', `homework/${H}`, hw));

test('trò đổi lịch được nhưng không đụng tới nội dung', () => {
  const s = P(base(), op('update', `lessons/${L}`, { start: '18:00', content: 'phá', files: [] }));
  assert.equal(s.lessons[L].start, '18:00'); assert.equal(s.lessons[L].content, 'bài'); assert.equal(s.lessons[L].files.length, 1); assert.equal(s.lessons[L].by, 'student');
  bad(() => P(s, op('delete', `lessons/${L}`)), /chỉ cô xóa/); const e = P(s, op('set', 'eeeeeeeeeeee', {}).path ? op('set', 'lessons/eeeeeeeeeeee', lesson) : null); assert.ok(!P(e, op('delete', 'lessons/eeeeeeeeeeee')).lessons.eeeeeeeeeeee);
});
test('trò không giao bài, không tự chấm, không đổi tên cô', () => {
  const s = base(); bad(() => P(s, op('set', `homework/${H}`, hw)), /cô giáo/); bad(() => P(s, op('set', 'members/teacher', { name: 'x' })), /cô giáo/);
  assert.equal(P(s, op('set', `submissions/${S}`, { answers: { [Q1]: 0 }, score: 10, status: 'graded', feedback: 'giỏi' })).submissions[S].score, null);
});
test('đáp án chỉ lộ sau khi có điểm, cô không thấy nháp', () => {
  let s = P(base(), op('set', `submissions/${S}`, { answers: { [Q1]: 1 } }));
  assert.ok(!JSON.stringify(view(s, 'student')).includes('"answer"')); assert.equal(view(s, 'teacher').submissions[0].answers, undefined);
  s = P(s, op('set', `submissions/${S}`, { answers: { [Q1]: 1, [Q2]: ' Don’t. ' }, status: 'submitted' }));
  assert.equal(s.submissions[S].score, 10); assert.equal(s.submissions[S].status, 'graded'); assert.ok(JSON.stringify(view(s, 'student')).includes('"answer"'));
  bad(() => P(s, op('set', `submissions/${S}`, { answers: {} })), /đã nộp/); assert.equal(view(s, 'student').keys, undefined);
});
test('có link thì chờ cô chấm, trả bài, xóa bài tập xóa luôn bài làm', () => {
  let s = P(base(), op('set', `submissions/${S}`, { answers: {}, link: 'https://x', status: 'submitted' })); assert.equal(s.submissions[S].status, 'submitted');
  bad(() => T(s, op('update', `submissions/${S}`, { status: 'graded', score: 11 })), /0 đến 10/);
  s = T(s, op('update', `submissions/${S}`, { status: 'graded', score: 7.25, feedback: 'ok', comments: { [Q1]: 'hay' } })); assert.equal(s.submissions[S].score, 7.25);
  s = T(s, op('update', `submissions/${S}`, { status: 'draft', feedback: 'lại' })); assert.equal(s.submissions[S].score, null); assert.equal(s.submissions[S].link, 'https://x');
  assert.deepEqual(T(s, op('delete', `homework/${H}`)).submissions, {}); bad(() => P(base(), op('set', `submissions/${S}`, { status: 'submitted' })), /trống/);
});
test('nộp trễ, dữ liệu sai, một lỗi thì không đổi gì', () => {
  assert.equal(apply(base(), 'student', [op('set', `submissions/${S}`, { link: 'https://x', status: 'submitted' })], '2027-01-15T21:01').submissions[S].late, true);
  const s = base(); for (const x of [{ date: '2027-02-30' }, { end: '10:00' }, { title: ' ' }]) bad(() => T(s, op('update', `lessons/${L}`, { title: 'mới' }), op('update', `lessons/${L}`, x))); assert.equal(s.lessons[L].title, 'U1');
  for (const p of ['keys/teacher', 'lessons/__proto__', '__proto__/x', 'lessons/a/b', 'submissions/x-teacher']) bad(() => T(s, op('set', p, { name: 'x' }))); assert.equal(fileIds(s).size, 1);
});
test('loại bài học: cô chọn nhiều loại và tự nhập, trò không sửa được', () => {
  const s = T(base(), op('update', `lessons/${L}`, { kinds: ['reading', 'speaking', 'lạ'], kindOther: ' Grammar ' }));
  assert.deepEqual(s.lessons[L].kinds, ['speaking', 'reading']); assert.equal(s.lessons[L].kindOther, 'Grammar');
  assert.deepEqual(P(s, op('update', `lessons/${L}`, { kinds: [], kindOther: '' })).lessons[L].kinds, ['speaking', 'reading']);
  bad(() => T(s, op('update', `lessons/${L}`, { kindOther: 'x'.repeat(41) })), /40 ký tự/);
});

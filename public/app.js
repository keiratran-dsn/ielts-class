'use strict';
/* Giao diện sổ lớp. Dữ liệu và quyền do server giữ (xem lib/class.js); trang chỉ hiển thị và gửi thay đổi. */

/* ---------- Công cụ chung ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('#main');
class Html { constructor(s) { this.s = s; } }
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const put = (v) => (Array.isArray(v) ? v.map(put).join('') : v instanceof Html ? v.s : v === false || v == null ? '' : esc(v));
/* html`...` tự escape mọi giá trị chèn vào, trừ kết quả của html`...` khác */
const html = (s, ...v) => new Html(s.reduce((o, x, i) => o + x + (i < v.length ? put(v[i]) : ''), ''));
const PATH = {
  pen: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', mic: 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11v1a6 6 0 0 0 12 0v-1M12 18v3M9 21h6',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', task: 'M6 4h12v16H6zM9 9h6M9 13h6M9 17h3', chart: 'M4 4v16h16M8 14l3-4 3 2 4-6', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-5 8-5s7 1 8 5', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  prev: 'M14 6l-6 6 6 6', next: 'M10 6l6 6-6 6', video: 'M3 7h12v10H3zM15 11l6-3v8l-6-3', pin: 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', book: 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
};
const icon = (n) => new Html(`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATH[n]}"/></svg>`);
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => 'abcdefghjkmnpqrstuvwxyz23456789'[n % 31]).join('');

/* ---------- Tranh minh họa (tự vẽ) ---------- */
const svg = (box, cls, body) => new Html(`<svg class="${cls}" viewBox="0 0 ${box}" aria-hidden="true">${body}</svg>`);
const LINE = 'stroke="#3b2418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const OWL = svg('130 150', 'pal', `<g ${LINE}><path d="M22 34L20 8l24 14zM108 34l2-26-24 14z" fill="#6f7fc8"/><path d="M65 16c36 0 50 24 50 60 0 44-20 70-50 70S15 120 15 76c0-36 14-60 50-60z" fill="#8c9be0"/><path d="M65 70c22 0 32 18 32 40 0 24-14 36-32 36s-32-12-32-36c0-22 10-40 32-40z" fill="#fff3d6"/><path d="M17 78c-12 12-12 36 2 48 8-12 8-32-2-48zM113 78c12 12 12 36-2 48-8-12-8-32 2-48z" fill="#6f7fc8"/><circle cx="44" cy="54" r="21" fill="#fff"/><circle cx="86" cy="54" r="21" fill="#fff"/><path d="M58 66h14l-7 13z" fill="#ff9d3c"/></g><circle cx="47" cy="55" r="9" fill="#3b2418"/><circle cx="83" cy="55" r="9" fill="#3b2418"/><circle cx="50" cy="51" r="3" fill="#fff"/><circle cx="86" cy="51" r="3" fill="#fff"/><path d="M52 98q5 5 10 0M68 98q5 5 10 0M60 112q5 5 10 0" fill="none" stroke="#e0b878" stroke-width="3" stroke-linecap="round"/>`);
const BUNNY = svg('140 170', 'pal', `<g ${LINE}><path d="M50 64C34 40 30 8 44 6s22 28 22 54zM80 60C80 34 90 4 104 8s4 36-12 56z" fill="#fff"/><path d="M50 52c-8-16-9-34-4-35s10 18 11 34zM88 50c2-16 8-32 13-30s0 20-6 32z" fill="#ffb3b8" stroke="none"/><path d="M70 112c30 0 40 20 40 56H30c0-36 10-56 40-56z" fill="#f15d41"/><path d="M71 52c32 0 46 16 46 36 0 22-18 34-46 34S25 110 25 88c0-20 14-36 46-36z" fill="#fff"/><path d="M108 168l10-52 12 3-9 49z" fill="#ffd372"/><path d="M118 116l9-14 3 17z" fill="#fff3d6"/><path d="M96 134c8-6 18-6 24 0 2 8-2 14-10 14-8-2-14-6-14-14z" fill="#fff"/><path d="M65 92h12l-6 6zM71 98v5M71 103q-7 7-13 1M71 103q7 7 13 1" fill="none"/></g><circle cx="50" cy="84" r="5.5" fill="#3b2418"/><circle cx="92" cy="84" r="5.5" fill="#3b2418"/><ellipse cx="40" cy="99" rx="8" ry="5" fill="#ffc6c4"/><ellipse cx="102" cy="99" rx="8" ry="5" fill="#ffc6c4"/>`);
const TULIPS = svg('110 120', 'tulips', `<g fill="none" stroke="#4fae5c" stroke-width="6" stroke-linecap="round"><path d="M36 118C36 92 32 72 26 52M74 118c0-20 4-42 12-62"/></g><path d="M36 112C20 104 14 90 16 78c14 6 20 18 20 34zM75 112c16-6 24-18 24-32-14 4-24 16-24 32z" fill="#6cc46f"/><path d="M26 54C10 54 6 38 12 20l9 9 6-15 7 15 9-7c4 18-1 32-17 32z" fill="#ff7f8a"/><path d="M26 54c-8-10-6-28 1-40 7 12 7 30-1 40z" fill="#ffc15e"/><path d="M87 58C71 56 69 40 77 24l8 10 8-14 5 16 10-5c1 18-5 29-21 27z" fill="#ff7f8a"/><path d="M87 58c-6-12-1-28 6-38 5 14 3 30-6 38z" fill="#ffc15e"/>`);
const FLAGS = new Html(`<svg class="flags" viewBox="0 0 800 80" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 8Q400 40 800 8" fill="none" stroke="#343b6e" stroke-width="3"/>${Array.from({ length: 13 }, (_, i) => { const x = 20 + i * 60, y = (v) => 8 + 32 * 2 * (v / 800) * (1 - v / 800); return `<path d="M${x} ${y(x)}L${x + 42} ${y(x + 42)}L${x + 21} ${y(x + 21) + 36}z" fill="${['#f15d41', '#ffffff', '#5fc3a8', '#8c9be0'][i % 4]}"/>`; }).join('')}</svg>`);
const CLOUD = '<path d="M34 108a30 30 0 0 1-4-59 42 42 0 0 1 80-12 34 34 0 0 1 50 34v37z" fill="#eaedff"/>';
const PIC = {
  speak: '<path d="M62 38h48a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14H88L74 96V84H62a14 14 0 0 1-14-14V52a14 14 0 0 1 14-14z" fill="#f15d41"/><path d="M112 66h24a10 10 0 0 1 10 10v12a10 10 0 0 1-10 10h-2v9l-11-9h-11a10 10 0 0 1-10-10V76a10 10 0 0 1 10-10z" fill="#343b6e"/><path d="M62 54h38M62 67h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  read: '<path d="M52 86l46-10 38 12-46 14z" fill="#343b6e"/><path d="M52 86v10l38 14v-8zM136 88v9l-46 13v-8z" fill="#fff" stroke="#343b6e" stroke-width="2"/><path d="M56 68l44-12 36 14-44 14z" fill="#5fc3a8"/><path d="M56 68v9l36 16v-9zM136 70v9L92 93v-9z" fill="#fff" stroke="#2f8a72" stroke-width="2"/><path d="M62 48l40-10 32 14-40 12z" fill="#f15d41"/><path d="M62 48v9l32 16v-9zM134 52v9L94 73v-9z" fill="#fff" stroke="#b83d26" stroke-width="2"/>',
  write: '<path d="M60 40h48v64H60z" fill="#fff" stroke="#343b6e" stroke-width="3"/><path d="M70 56h28M70 68h28M70 80h16" stroke="#b9c0e8" stroke-width="4" stroke-linecap="round"/><path d="M96 92l34-44 13 10-34 44-16 7z" fill="#ffd372" stroke="#343b6e" stroke-width="3" stroke-linejoin="round"/><path d="M130 48l6-8 13 10-6 8z" fill="#f15d41" stroke="#343b6e" stroke-width="3" stroke-linejoin="round"/>',
  listen: '<path d="M62 84V72a36 36 0 0 1 72 0v12" fill="none" stroke="#343b6e" stroke-width="8"/><rect x="50" y="74" width="24" height="32" rx="10" fill="#f15d41"/><rect x="122" y="74" width="24" height="32" rx="10" fill="#f15d41"/>',
  test: '<path d="M98 32l13 27 30 4-22 21 6 30-27-15-27 15 6-30-22-21 30-4z" fill="#ffc83d" stroke="#e39b12" stroke-width="3" stroke-linejoin="round"/>',
  abc: '<path d="M58 104l28-66h20l28 66h-20l-5-14H83l-5 14z" fill="#343b6e"/><path d="M89 74h14l-7-20z" fill="#eaedff"/><circle cx="142" cy="46" r="8" fill="#f15d41"/><path d="M50 50l9 9M59 50l-9 9" stroke="#5fc3a8" stroke-width="5" stroke-linecap="round"/>',
};
const picOf = (t) => (/speak|nói|giao tiếp|conversation/i.test(t) ? 'speak' : /listen|nghe/i.test(t) ? 'listen' : /writ|viết/i.test(t) ? 'write' : /read|đọc|vocab|từ vựng/i.test(t) ? 'read' : /test|kiểm tra|thi\b|exam/i.test(t) ? 'test' : 'abc');
const scene = (t) => svg('160 110', 'scene', CLOUD + PIC[picOf(t)]);

let toastTimer;
function toast(t) { $('#toast').textContent = t; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 4000); }
function ask(text, yes = 'Đồng ý') {
  const d = $('#ask'); $('#ask-t').textContent = text; $('#ask-ok').textContent = yes; d.returnValue = ''; d.showModal();
  return new Promise((ok) => d.addEventListener('close', () => ok(d.returnValue === 'ok'), { once: true }));
}
const go = (h) => { if (location.hash === h) route(); else location.hash = h; };

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const nowIso = () => { const d = new Date(); return `${iso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const DOW = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const day = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const fmtDay = (s) => { const d = day(s); return `${DOW[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`; };
const fmtDue = (s) => { const d = day(s.slice(0, 10)); return `${s.slice(11)} ${DOW[d.getDay()].toLowerCase()} ${d.getDate()}/${d.getMonth() + 1}`; };
const fmtScore = (n) => (n == null ? '–' : String(Math.round(n * 100) / 100).replace('.', ','));
const fmtSize = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const link = (s) => s.replace(/https:\/\/[^\s<]+[^\s<.,;:!?)&]/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
const linked = (s) => new Html(link(esc(s)));
/* "## tiêu đề", "- gạch đầu dòng", "1. đánh số", **đậm**, *nghiêng*, link https tự bấm được */
function prose(src) {
  const inline = (s) => link(esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>'));
  const out = []; let list = null, para = [];
  const flush = () => { if (para.length) out.push(`<p>${para.join('<br>')}</p>`); para = []; if (list) out.push(`<${list.t}>${list.i.map((x) => `<li>${x}</li>`).join('')}</${list.t}>`); list = null; };
  for (const line of String(src).split(/\r?\n/)) {
    const h = /^#{1,3}\s+(.+)/.exec(line), u = /^\s*[-•]\s+(.+)/.exec(line), o = /^\s*\d+[.)]\s+(.+)/.exec(line);
    if (h) { flush(); out.push(`<h3>${inline(h[1])}</h3>`); }
    else if (u || o) { const t = u ? 'ul' : 'ol'; if (list?.t !== t) { flush(); list = { t, i: [] }; } list.i.push(inline((u || o)[1])); }
    else if (!line.trim()) flush();
    else { if (list) flush(); para.push(inline(line)); }
  }
  flush(); return new Html(`<div class="prose">${out.join('')}</div>`);
}

/* ---------- Dữ liệu ---------- */
let me = null, role = null, open = false, rev = -1, seenAt = 0;
const S = { class: [], members: [], lessons: [], homework: [], submissions: [] };
const isT = () => me.role === 'teacher';
const className = () => S.class.find((x) => x.id === 'info')?.name || 'Lớp tiếng Anh';
const find = (c, id) => S[c].find((x) => x.id === id);
const subOf = (hw, mid) => find('submissions', `${hw}-${mid}`);
const holder = (role) => S.members.find((m) => m.role === role);
const pupil = () => holder('student');
/* Bài làm của học trò duy nhất, xem được từ cả hai phía */
const work = (h) => { const p = isT() ? pupil() : me; return p && subOf(h.id, p.id); };
const stateOf = (h) => work(h)?.status || 'draft';
const lessonsByDate = () => [...S.lessons].sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
const hwByDue = () => [...S.homework].sort((a, b) => b.due.localeCompare(a.due));
async function call(url, data, keepalive) {
  let r;
  try { r = await fetch(url, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), keepalive } : {}); }
  catch { throw new Error('Chưa kết nối được. Kiểm tra mạng rồi thử lại.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Máy chủ gặp lỗi. Thử lại sau nhé.'), { status: r.status, entry: d.entry });
  return d;
}
function take(d) {
  seenAt = Date.now(); if (d.rev < rev) return; // câu trả lời cũ về trễ
  const fresh = d.rev !== rev; rev = d.rev; role = d.role; open = d.entry === 'open'; for (const k of Object.keys(S)) S[k] = d[k];
  me = holder(role) || null; if (fresh && opened) changed();
}
/* Mỗi lần gọi là một lượt ghi vào kho, nên các thay đổi đi cùng nhau được gửi chung */
const send = async (ops, keepalive) => take(await call('/api/state', { ops }, keepalive));
const set = (c, id, data) => ({ op: 'set', path: `${c}/${id}`, data }), edit = (c, id, data) => ({ op: 'update', path: `${c}/${id}`, data }), del = (c, id) => ({ op: 'delete', path: `${c}/${id}` });
const save = (c, id, data) => send([set(c, id, data)]), patch = (c, id, data) => send([edit(c, id, data)]), drop = (c, id) => send([del(c, id)]);

/* ---------- File ---------- */
const FILE_HINT = 'Ảnh, PDF, Word, ghi âm, video. Tối đa 50 MB mỗi file.';
async function uploadAll(input) {
  const out = [];
  for (const f of input?.files || []) {
    if (f.size > 52428800) throw new Error(`"${f.name}" lớn hơn 50 MB. Để trên Google Drive rồi dán link nhé.`);
    if (!f.size) throw new Error(`"${f.name}" là file trống.`);
    const { id, url } = await call('/api/upload', { name: f.name, size: f.size });
    const r = await fetch(url, { method: 'PUT', body: f }).catch(() => null);
    if (!r?.ok) throw new Error(`Chưa tải được "${f.name}". Thử lại nhé.`);
    out.push({ id, name: f.name.slice(0, 200), type: f.type.split(';')[0], size: f.size });
  }
  if (input) input.value = '';
  return out;
}
function fileList(files, canDelete) {
  if (!files?.length) return '';
  return html`<ul class="files">${files.map((f) => { const u = `/api/file?id=${encodeURIComponent(f.id)}`; return html`<li><div class="row"><a href="${u}" target="_blank" rel="noopener">${f.name}</a><span class="row"><span class="soft small">${fmtSize(f.size)}</span>${canDelete && html`<button type="button" class="danger" data-del-file="${f.id}">Xóa</button>`}</span></div>
    ${f.type.startsWith('image/') && html`<img src="${u}" alt="${f.name}" loading="lazy">`}${f.type.startsWith('audio/') && html`<audio controls preload="none" src="${u}"></audio>`}${f.type.startsWith('video/') && html`<video controls preload="metadata" src="${u}"></video>`}</li>`; })}</ul>`;
}
const filePick = (id, label) => html`<input id="${id}" type="file" multiple aria-label="${label}"><small>${FILE_HINT}</small>`;
/* Sửa danh sách file trong form; file bị bỏ thì server xóa khi lưu */
function fileEditor(box, files) {
  const kept = [...files];
  const draw = () => { box.innerHTML = put(fileList(kept, true)); };
  box.addEventListener('click', (e) => { const id = e.target.dataset.delFile; if (!id) return; kept.splice(kept.findIndex((f) => f.id === id), 1); draw(); });
  draw(); return { kept };
}

/* ---------- Form ---------- */
function onSubmit(form, fn) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const btns = $$('button:not(:disabled)', form), err = $('.error', form); err.textContent = ''; btns.forEach((b) => { b.disabled = true; });
    try { await fn(Object.fromEntries(new FormData(form)), e); } catch (x) { err.textContent = x.message; err.scrollIntoView({ block: 'nearest' }); }
    btns.forEach((b) => { b.disabled = false; });
  });
}
const act = (fn) => async (e) => { const b = e.currentTarget; b.disabled = true; try { await fn(b); } catch (x) { toast(x.message); } b.disabled = false; };
const need = (v, label) => { const s = String(v ?? '').trim(); if (!s) throw new Error(`Thiếu ${label}.`); return s; };
function show(content, wide) { main.className = wide ? '' : 'page'; main.innerHTML = put(content); }

/* ---------- Khung trang ---------- */
function nav(active) {
  const items = [['#lich', isT() ? 'Lịch dạy' : 'Lịch học', 'cal'], ['#bai-tap', 'Bài tập', 'task'], ...(isT() ? [] : [['#luyen-tap', 'Luyện tập', 'pen']]), ['#ket-qua', 'Kết quả', 'chart'], ['#toi', 'Tài khoản', 'user']];
  $('#top').innerHTML = put(html`<div class="brand"><span>${className()}</span></div><nav class="${items.length > 4 && 'five'}" aria-label="Chính">${items.map(([h, t, i]) => html`<a href="${h}" ${h === active && new Html('aria-current="page"')}>${icon(i)}${t}</a>`)}</nav>${OWL}`);
}
/* Lần đầu mở link: chỉ hỏi tên */
function gate() {
  $('#top').innerHTML = ''; const T = role === 'teacher';
  show(html`<div class="gate">${FLAGS}<div class="pals">${OWL}${BUNNY}</div><div class="title"><h1>${className()}</h1><p class="soft">Lịch học, bài học và bài tập của hai cô trò.</p></div>
    <div class="roles"><form class="role"><h2>${T ? 'Chào cô giáo!' : 'Chào bạn!'}</h2><label>${T ? 'Tên của cô' : 'Tên của bạn'}<input id="g-name" name="name" required maxlength="80" autocomplete="name"></label><p class="error" role="alert"></p><button class="main">Vào lớp</button></form></div></div>`, true);
  onSubmit($('form', main), async (d) => { await save('members', role, { name: need(d.name, 'tên') }); go('#lich'); });
}
/* Màn hình đầu: chọn vai rồi vào thẳng trang của mình */
function choose(needCode) {
  $('#top').innerHTML = ''; role = me = null;
  const card = (r, title, what) => html`<button type="button" class="role pick" data-role="${r}">${r === 'teacher' ? OWL : BUNNY}<b>${title}</b><span>${what}</span></button>`;
  show(html`<div class="gate">${FLAGS}<div class="pals">${TULIPS}</div><div class="title"><h1>Lớp tiếng Anh</h1><p>Bạn là ai?</p></div>
    <div class="roles">${card('teacher', 'Cô giáo', 'Soạn bài, giao bài tập, chấm điểm')}${card('student', 'Học trò', 'Xem bài, làm bài tập, xem điểm')}
    ${needCode && html`<label class="code">Mã lớp<small>Chỉ cần nhập một lần trên mỗi máy</small><input id="g-code" autocomplete="off" autocapitalize="none" spellcheck="false"></label>`}<p class="error code" role="alert"></p></div></div>`, true);
  $$('[data-role]').forEach((b) => b.addEventListener('click', async () => {
    const err = $('.error', main), code = $('#g-code')?.value; err.textContent = ''; if (needCode && !code.trim()) { err.textContent = 'Nhập mã lớp trước nhé.'; return $('#g-code').focus(); }
    $$('[data-role]').forEach((x) => { x.disabled = true; });
    try { await call('/api/choose', { role: b.dataset.role, code }); history.replaceState(null, '', '/'); await start(); }
    catch (e) { err.textContent = e.message; $$('[data-role]').forEach((x) => { x.disabled = false; }); }
  }));
}
const outside = (e) => (e.entry ? choose(e.entry === 'code') : locked(e.message));
function locked(t) {
  $('#top').innerHTML = ''; role = me = null;
  show(html`<div class="gate">${FLAGS}<div class="pals">${OWL}${BUNNY}</div><div class="title"><h1>Lớp tiếng Anh</h1><p>${t}</p></div></div>`, true);
}

/* ---------- Lịch ---------- */
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* trình duyệt chặn lưu trữ */ } } };
let sel = today(), view = store.get('lop-view') === 'month' ? 'month' : 'week';
const monday = (s) => plus(s, -((day(s).getDay() + 6) % 7));
const DS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], dm = (s) => `${s.slice(8)}/${s.slice(5, 7)}`;
const tone = (t) => `c${[...t.toLowerCase().replace(/[\d:].*$/, '')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) % 3}`;
const hrefOf = (l) => (isT() ? '#sua-buoi-' : '#buoi-') + l.id;
const online = (p) => /https:\/\/\S+/.exec(p || '')?.[0];
function lessonCard(l) {
  const u = online(l.place), hw = S.homework.filter((h) => h.lesson === l.id).length;
  return html`<div class="lesson ${!!l.cancelled && 'off'}"><div><p class="when">${l.start} – ${l.end}</p><a class="t" href="${hrefOf(l)}">${l.title}</a>${kindTags(l)}<p class="small soft">${l.content ? 'Đã có nội dung' : 'Chưa có nội dung'}${!!hw && `, ${hw} bài tập`}</p>
    <p class="where small">${l.cancelled ? html`<span class="red">Buổi này nghỉ</span>` : u ? html`<span>${icon('video')}Trực tuyến</span><a class="join" href="${u}" target="_blank" rel="noopener noreferrer">Vào lớp</a>` : l.place && html`<span>${icon('pin')}${l.place}</span>`}</p></div>${scene(l.title)}</div>`;
}
const upItem = (l) => html`<li><a class="item" href="${hrefOf(l)}">${icon('cal')}<b>${l.title}</b><span class="small soft">${DS[day(l.date).getDay()]}, ${dm(l.date)}</span><span class="end">${l.start} – ${l.end}</span></a></li>`;
/* Loại bài học: cô chọn nhiều loại một lúc, thêm một loại tự nhập */
const KINDS = [['speaking', 'Speaking'], ['listening', 'Listening'], ['writing', 'Writing'], ['reading', 'Reading']];
const kindTags = (l) => { const k = KINDS.filter(([v]) => l.kinds?.includes(v)); return (!!k.length || !!l.kindOther) && html`<span class="kinds">${k.map(([v, t]) => html`<span class="kd ${v}">${t}</span>`)}${l.kindOther && html`<span class="kd">${l.kindOther}</span>`}</span>`; };
/* Dòng chi tiết dùng chung cho bảng tuần của cô và trò */
const lessonNote = (l) => { const n = S.homework.filter((h) => h.lesson === l.id).length; return [l.cancelled ? 'Nghỉ' : online(l.place) ? 'Trực tuyến' : l.place, n ? `${n} bài tập` : '', l.content || l.files?.length ? 'Có bài học' : ''].filter(Boolean).join(', '); };
const hwNote = (h) => { const x = work(h), st = x?.status; return st === 'graded' ? `${fmtScore(x.score)} điểm` : st === 'submitted' ? 'Chờ chấm' : st === 'draft' ? 'Đang làm' : 'Chưa làm'; };
/* Bảng tuần: mỗi ngày một ô như bảng tháng, thêm địa điểm và bài tập. Cô bấm vào ngày để soạn, trò bấm để xem chi tiết bên dưới */
function weekTable(days, lessons, homework) {
  const t = today(), T = isT();
  return html`<div class="cal wk">${days.map((k) => html`<div class="dow ${k === t && 'now'}">${DS[day(k).getDay()]}</div>`)}${days.map((k) => {
    const ls = lessons.filter((l) => l.date === k), hs = homework.filter((h) => h.due.startsWith(k));
    return html`<div ${T ? 'data-day' : 'data-pick'}="${k}" class="day ${k === t && 'today'} ${!T && k === sel && 'sel'} ${!ls.length && !hs.length && 'empty'}"><div class="num">${T ? html`<b>${Number(k.slice(8))}</b>` : html`<button type="button" data-sel="${k}" aria-pressed="${String(k === sel)}" aria-label="${DOW[day(k).getDay()]} ${dm(k)}"><b>${Number(k.slice(8))}</b></button>`}<span class="dname">${DOW[day(k).getDay()]}</span><a class="add" href="#buoi-moi-${k}" aria-label="Thêm buổi học ngày ${dm(k)}">+</a></div>
      ${ls.map((l) => { const n = lessonNote(l); return html`<a class="ev ${tone(l.title)} ${!!l.cancelled && 'off'}" href="${hrefOf(l)}"><b>${l.start}–${l.end}</b> <br>${l.title}${kindTags(l)}${n && html`<small>${n}</small>`}</a>`; })}${hs.map((h) => html`<a class="due" href="#bai-${h.id}"><b>Hạn ${h.due.slice(11)}</b> <br>${h.title}<small>${hwNote(h)}</small></a>`)}</div>`; })}</div>`;
}
function calendar() {
  const T = isT(), lessons = lessonsByDate(), homework = hwByDue(), t = today(), now = nowIso(), days = Array.from({ length: 7 }, (_, i) => plus(monday(sel), i)), live = lessons.filter((l) => !l.cancelled);
  const todo = homework.filter((h) => stateOf(h) === (T ? 'submitted' : 'draft')).reverse(), mine = lessons.filter((l) => l.date === sel), dueSel = homework.filter((h) => h.due.startsWith(sel)), nToday = live.filter((l) => l.date === t).length, thisWeek = live.filter((l) => monday(l.date) === monday(t)).length;
  const coming = live.filter((l) => `${l.date}T${l.end}` >= now && l.date !== sel).slice(0, 4), inWeek = live.filter((l) => days.includes(l.date)).length, g = homework.filter((h) => stateOf(h) === 'graded');
  const [y, m] = sel.split('-').map(Number);
  const agenda = html`${weekTable(days, lessons, homework)}
    <div class="dayhead"><h2>${DOW[day(sel).getDay()]}, ${dm(sel)}</h2><span class="soft">${mine.length ? `${mine.length} buổi học` : ''}</span></div>${mine.map(lessonCard)}${!!dueSel.length && html`<div style="margin-bottom:14px">${hwList(dueSel)}</div>`}
    ${!mine.length && html`<p class="empty-note" style="margin-bottom:14px"><b>Không có buổi học</b><a href="#buoi-moi-${sel}">Thêm buổi học ngày này</a></p>`}
    ${!!coming.length && html`<section style="margin-top:22px"><h2>Sắp tới</h2><ul class="list">${coming.map(upItem)}</ul></section>`}`;
  const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, weeks = Math.ceil((lead + new Date(y, m, 0).getDate()) / 7);
  const monthView = () => html`<div class="cal">${[1, 2, 3, 4, 5, 6, 0].map((i) => html`<div class="dow">${DS[i]}</div>`)}${Array.from({ length: weeks * 7 }, (_, i) => iso(new Date(y, m - 1, 1 - lead + i))).map((k) => {
    const inM = k.slice(0, 7) === sel.slice(0, 7), ls = lessons.filter((l) => l.date === k), hs = homework.filter((h) => h.due.startsWith(k));
    return html`<div data-day="${k}" class="day ${!inM && 'out'} ${k === t && 'today'} ${!ls.length && !hs.length && 'empty'}"><div class="num"><b>${Number(k.slice(8))}</b><span class="dname">${DOW[day(k).getDay()]}</span><a class="add" href="#buoi-moi-${k}" aria-label="Thêm buổi học ngày ${dm(k)}">+</a></div>${ls.map((l) => html`<a class="ev ${tone(l.title)} ${!!l.cancelled && 'off'}" href="${hrefOf(l)}"><b>${l.start}</b> ${l.title}${!!l.cancelled && ' (nghỉ)'}${kindTags(l)}</a>`)}${hs.map((h) => html`<a class="due" href="#bai-${h.id}">Hạn ${h.due.slice(11)} ${h.title}</a>`)}</div>`; })}</div><p class="soft small tip">Bấm vào một ngày để ${T ? 'soạn bài và giao bài tập' : 'xem bài hoặc thêm buổi học'}.</p>`;
  show(html`<div class="greet"><div><h1>Chào ${me.name}!</h1><p class="soft">${nToday ? `Hôm nay bạn có ${nToday} buổi ${T ? 'dạy' : 'học'}` : `Tuần này bạn có ${thisWeek} buổi ${T ? 'dạy' : 'học'}`}</p></div><a class="bell" href="#bai-tap" aria-label="${todo.length} bài ${T ? 'chờ chấm' : 'cần làm'}">${icon('bell')}${!!todo.length && html`<i></i>`}</a><a class="face" href="#toi" aria-label="Tài khoản">${me.name.trim().split(/\s+/).at(-1)[0].toUpperCase()}</a><div class="pals">${TULIPS}${OWL}${BUNNY}</div></div>
    <div class="tools"><div class="pager"><button type="button" data-go="-1" aria-label="${view === 'week' ? 'Tuần trước' : 'Tháng trước'}">${icon('prev')}</button><span>${view === 'week' ? `Tuần ${dm(days[0])} – ${dm(days[6])}` : `Tháng ${m}/${y}`}</span><button type="button" data-go="1" aria-label="${view === 'week' ? 'Tuần sau' : 'Tháng sau'}">${icon('next')}</button></div>
      <button type="button" data-go="0">Hôm nay</button><div class="seg" role="group" aria-label="Kiểu xem"><button type="button" data-view="week" aria-pressed="${String(view === 'week')}">Tuần</button><button type="button" data-view="month" aria-pressed="${String(view === 'month')}">Tháng</button></div></div>
    <div class="split"><div>${view === 'month' ? monthView() : T ? html`${weekTable(days, lessons, homework)}<p class="soft small tip">Bấm vào một ngày để soạn bài và giao bài tập.</p>` : agenda}</div>
    <div class="rail"><div class="stack acts" style="gap:10px"><a class="btn main" href="#buoi-moi-${sel}">+ Thêm buổi học</a></div>
      <div><h2>${T ? 'Chờ cô chấm' : 'Bài cần làm'}${!!todo.length && html`<span class="badge">${todo.length}</span>`}</h2>${todo.length ? html`<ul class="list">${todo.slice(0, 4).map((h) => html`<li><a class="item" href="#bai-${h.id}">${icon('task')}<b>${h.title}</b><span class="small ${!T && h.due < now ? 'red' : 'soft'}">${!T && h.due < now ? 'Quá hạn' : 'Hạn'} ${fmtDue(h.due)}</span></a></li>`)}</ul>` : html`<p class="soft">Không có bài nào.</p>`}</div>
      <div><h2>Tổng quan</h2><div class="nums"><p>${icon('cal')}<b>${inWeek}</b><span>Buổi trong tuần</span></p><p>${icon('task')}<b>${homework.length - homework.filter((h) => stateOf(h) === 'draft').length}/${homework.length}</b><span>Bài đã nộp</span></p><p>${icon('chart')}<b>${g.length ? fmtScore(Math.round((g.reduce((n, h) => n + work(h).score, 0) / g.length) * 10) / 10) : '–'}</b><span>Điểm trung bình</span></p></div></div></div></div>`, true);
  const on = (q, f) => $$(q, main).forEach((b) => b.addEventListener('click', (e) => f(b, e)));
  on('[data-sel]', (b) => { sel = b.dataset.sel; route(); $(`[data-sel="${sel}"]`)?.focus(); });
  on('[data-pick]', (c, e) => { if (!e.target.closest('a,button')) { sel = c.dataset.pick; route(); } });
  on('[data-view]', (b) => { view = b.dataset.view; store.set('lop-view', view); route(); });
  on('[data-go]', (b) => { const n = Number(b.dataset.go); sel = !n ? t : view === 'week' ? plus(sel, n * 7) : iso(new Date(y, m - 1 + n, 1)); route(); });
  on('[data-day]', (c, e) => {
    if (e.target.closest('a')) return; const d = c.dataset.day, l = lessons.find((x) => x.date === d);
    if (l) return go(hrefOf(l));
    go(`#buoi-moi-${d}`);
  });
}

/* ---------- Bài học ---------- */
const missing = (t) => show(html`<p class="empty-note"><b>${t}</b><a href="#lich">Về lịch học</a></p>`);
const edited = (l) => { const w = find('members', l.by); return w && l.at && html`<p class="soft small">${w.id === me.id ? 'Bạn' : w.name} cập nhật lịch lúc ${fmtDue(l.at)}</p>`; };
function lesson(id) {
  const l = find('lessons', id); if (!l) return missing('Buổi học này không còn nữa.');
  const hw = hwByDue().filter((h) => h.lesson === id);
  show(html`<p><a href="#lich">Lịch học</a></p><div class="head" style="margin:8px 0 0"><h1>${l.title}</h1><a class="btn" href="#sua-buoi-${id}">${isT() ? 'Soạn bài' : 'Đổi lịch'}</a></div>
    <p class="meta"><span>${fmtDay(l.date)}</span><span>${l.start}–${l.end}</span>${l.place && html`<span>${linked(l.place)}</span>`}${!!l.cancelled && html`<strong class="red">Buổi này nghỉ</strong>`}</p>${kindTags(l)}${edited(l)}
    <section><h2>Nội dung bài học</h2>${l.content ? prose(l.content) : html`<p class="empty-note">${isT() ? 'Chưa có nội dung. Bấm Soạn bài để thêm từ vựng, ngữ pháp, link video…' : 'Cô giáo chưa đăng nội dung buổi này.'}</p>`}</section>
    ${!!l.files?.length && html`<section><h2>Tài liệu</h2>${fileList(l.files)}</section>`}
    <section><div class="head"><h2 style="margin-right:auto">Bài tập về nhà</h2>${isT() && html`<a class="btn main" href="#giao-bai-${id}">Giao bài tập</a>`}</div>${hw.length ? hwList(hw) : html`<p class="soft">Buổi này chưa có bài tập.</p>`}</section>`);
}
/* Cô: lịch + nội dung + bài tập của buổi, lưu một lần. Trò: chỉ phần lịch. */
function lessonForm(id, date) {
  const T = isT(), last = lessonsByDate().at(-1), l = id ? find('lessons', id) : { title: '', date: date || today(), start: last?.start || '19:00', end: last?.end || '20:30', place: last?.place || '', content: '', files: [] };
  if (!l) return missing('Buổi học này không còn nữa.');
  const hw = id ? hwByDue().filter((h) => h.lesson === id) : [], after = lessonsByDate().find((x) => !x.cancelled && x.date > l.date), full = !!(l.content || l.files?.length || hw.length);
  show(html`${id && html`<p><a href="#buoi-${id}">${T ? 'Xem như học trò' : 'Quay lại buổi học'}</a></p>`}<div class="head" style="margin-top:8px"><h1>${fmtDay(l.date)}</h1></div>${id && edited(l)}<form class="stack" style="margin-top:16px">
    <div class="box lich" role="group" aria-labelledby="k-lich"><h2 id="k-lich">Lịch</h2><label>Tên buổi học<input id="l-title" name="title" required maxlength="200" value="${l.title}" placeholder="Unit 5: Present perfect"></label>
    <div class="cols when3"><label>Ngày<input id="l-date" type="date" name="date" required value="${l.date}"></label><label>Bắt đầu<input id="l-start" type="time" name="start" required value="${l.start}"></label><label>Kết thúc<input id="l-end" type="time" name="end" required value="${l.end}"></label></div>
    <label>Địa điểm hoặc link học online<input id="l-place" name="place" maxlength="500" value="${l.place}"></label>
    ${!id && html`<label>Số buổi, lặp hằng tuần<small>Mỗi buổi cách nhau 7 ngày.${T && ' Loại bài học áp dụng cho mọi buổi, nội dung và bài tập chỉ gắn vào buổi đầu.'}</small><input id="l-weeks" type="number" name="weeks" min="1" max="30" value="1"></label>`}
    ${id && html`<label class="tick"><input id="l-off" type="checkbox" name="cancelled" ${!!l.cancelled && 'checked'}>Buổi này nghỉ</label>`}</div>
    ${T && html`<div class="box noidung" role="group" aria-labelledby="k-noidung"><h2 id="k-noidung">Nội dung bài học</h2>
      <div class="field" role="group" aria-labelledby="k-loai"><span id="k-loai">Loại bài học</span><small>Chọn được nhiều loại, hiện luôn trên lịch.</small><div class="picks">${KINDS.map(([v, t]) => html`<label class="kd ${v}"><input type="checkbox" data-kind="${v}" ${!!l.kinds?.includes(v) && 'checked'}>${t}</label>`)}<label class="kd"><input type="checkbox" id="l-other" ${!!l.kindOther && 'checked'}>Khác</label></div>
        <input id="l-kind" maxlength="40" aria-label="Loại bài học khác" placeholder="Nhập loại khác, ví dụ: Grammar" value="${l.kindOther || ''}" ${!l.kindOther && 'hidden'}></div>
      <label>Bài học<small>## tiêu đề, - gạch đầu dòng, **chữ đậm**, *chữ nghiêng*, link tự bấm được.</small><textarea id="l-content" name="content" rows="10" maxlength="50000">${l.content}</textarea></label>
      <div class="field">Tài liệu đính kèm<div id="kept"></div>${filePick('l-files', 'Chọn tài liệu')}</div></div>
    <div class="box baitap" role="group" aria-labelledby="k-baitap"><h2 id="k-baitap">Bài tập về nhà</h2>${!!hw.length && hwList(hw)}<label>${hw.length ? 'Giao thêm bài' : 'Đề bài'}<small>Trò trả lời bằng ảnh, file hoặc link. Muốn có trắc nghiệm, điền từ, ô viết: bấm "Lưu và soạn câu hỏi".</small><textarea id="l-hw" name="hw" rows="4" maxlength="20000"></textarea></label>
      <label>Hạn nộp<input id="l-due" type="datetime-local" name="due" value="${after ? `${after.date}T${after.start}` : `${plus(l.date, 7)}T21:00`}"></label></div>`}
    <p class="error" role="alert"></p><div class="row"><button class="main">Lưu</button>${T && html`<button value="q">Lưu và soạn câu hỏi</button>`}<a class="btn" href="#lich">Hủy</a>${id && (T || !full) && html`<button type="button" class="danger" id="del" style="margin-left:auto">Xóa buổi học</button>`}</div></form>`);
  const ed = T && fileEditor($('#kept'), l.files || []), first = id || newId(), hid = newId();
  $('#l-other')?.addEventListener('change', (e) => { $('#l-kind').hidden = !e.target.checked; if (e.target.checked) $('#l-kind').focus(); });
  $('#l-date').addEventListener('change', (e) => { if (e.target.value) $('h1', main).textContent = fmtDay(e.target.value); });
  onSubmit($('form', main), async (d, e) => {
    const rec = { title: need(d.title, 'tên buổi học'), date: d.date, start: d.start.slice(0, 5), end: d.end.slice(0, 5), place: d.place.trim(), cancelled: !!d.cancelled }, more = e.submitter?.value === 'q', task = T ? d.hw.trim() : '';
    if (rec.end <= rec.start) throw new Error('Giờ kết thúc phải sau giờ bắt đầu.');
    if (task && !d.due) throw new Error('Thiếu hạn nộp bài tập.');
    const kind = T ? { kinds: $$('[data-kind]:checked', main).map((x) => x.dataset.kind), kindOther: $('#l-other').checked ? need($('#l-kind').value, 'tên loại bài học khác') : '' } : {};
    const diff = Object.fromEntries(Object.entries(rec).filter(([k, v]) => v !== (k === 'cancelled' ? !!l[k] : l[k])));
    const body = {}; if (T) { ed.kept.push(...await uploadAll($('#l-files'))); Object.assign(body, { ...kind, content: d.content.trim(), files: ed.kept }); }
    // Buổi đã có: chỉ gửi phần mình vừa đổi, để cô và trò sửa cùng lúc không đè lên nhau
    const ops = [id ? edit('lessons', id, { ...diff, ...body }) : set('lessons', first, { ...rec, ...body })];
    const n = id ? 1 : Math.min(30, Math.max(1, Math.trunc(Number(d.weeks)) || 1));
    for (let i = 1; i < n; i++) ops.push(set('lessons', `${first}w${i}`, { ...rec, ...kind, date: plus(rec.date, i * 7) }));
    if (task) ops.push(set('homework', hid, { title: `Bài tập ${rec.title}`.slice(0, 200), due: d.due.slice(0, 16), lesson: first, instructions: task, questions: [], files: [] }));
    await send(ops);
    toast(n > 1 ? `Đã tạo ${n} buổi học.` : task ? 'Đã lưu buổi học và giao bài.' : 'Đã lưu buổi học.');
    go(more ? (task ? `#sua-bai-${hid}` : `#giao-bai-${first}`) : `#buoi-${first}`);
  });
  $('#del')?.addEventListener('click', act(async () => { if (!await ask(full ? 'Xóa buổi học này cùng nội dung và tài liệu? Bài tập đã giao vẫn được giữ.' : 'Xóa buổi học này?', 'Xóa')) return; await drop('lessons', id); toast('Đã xóa buổi học.'); go('#lich'); }));
}

/* ---------- Danh sách bài tập ---------- */
function hwList(list) {
  const now = nowIso();
  return html`<ul class="list">${list.map((h) => {
    const s = work(h), st = s?.status, late = (!st || st === 'draft') && h.due < now, l = find('lessons', h.lesson);
    const end = st === 'graded' ? html`<span class="score">${fmtScore(s.score)}</span>` : st === 'submitted' ? html`<strong class="${isT() && 'red'}">Chờ chấm</strong>` : st === 'draft' ? 'Đang làm' : 'Chưa làm';
    return html`<li><a class="item" href="#bai-${h.id}">${icon('task')}<b>${h.title}</b><span class="small ${late ? 'red' : 'soft'}">${late ? 'Quá hạn' : 'Hạn'} ${fmtDue(h.due)}${l && ` · ${l.title}`}</span><span class="end">${end}</span></a></li>`;
  })}</ul>`;
}
function homeworkList() {
  const list = hwByDue(), by = (st) => list.filter((h) => stateOf(h) === st), open = [isT() ? 'Trò chưa nộp' : 'Cần làm', by('draft').reverse()], wait = [isT() ? 'Chờ cô chấm' : 'Đã nộp, chờ cô chấm', by('submitted')];
  const groups = [...(isT() ? [wait, open] : [open, wait]), ['Đã có điểm', by('graded')]];
  show(html`<div class="head"><h1>Bài tập</h1>${isT() && html`<a class="btn main" href="#giao-bai">Giao bài tập</a>`}</div>
    ${list.length ? groups.filter(([, l]) => l.length).map(([t, l]) => html`<section><h2>${t}</h2>${hwList(l)}</section>`) : html`<p class="empty-note"><b>Chưa có bài tập nào</b>${isT() ? 'Bấm vào một ngày trên lịch để giao bài cho buổi đó.' : 'Khi cô giao bài, bạn sẽ thấy ở đây.'}</p>`}`);
}

/* ---------- Soạn bài tập ---------- */
function homeworkForm(id, lessonId) {
  const h = id ? find('homework', id) : { title: '', instructions: '', due: `${plus(today(), 7)}T21:00`, lesson: lessonId || '', questions: [], files: [] };
  if (!h) return missing('Bài tập này không còn nữa.');
  const qs = structuredClone(h.questions);
  const started = id && S.submissions.some((s) => s.hw === id && s.status !== 'draft');
  show(html`<div class="head"><h1>${id ? 'Sửa bài tập' : 'Giao bài tập'}</h1></div>${started && html`<p class="empty-note" style="margin-bottom:16px"><b>Trò đã nộp bài này</b>Sửa câu hỏi hoặc đáp án không tự đổi điểm đã chấm.</p>`}<form class="stack">
    <label>Tên bài tập<input id="h-title" name="title" required maxlength="200" value="${h.title}"></label>
    <div class="cols"><label>Hạn nộp<input id="h-due" type="datetime-local" name="due" required value="${h.due}"></label>
    <label>Thuộc buổi học<select id="h-lesson" name="lesson"><option value="">Không gắn buổi nào</option>${lessonsByDate().reverse().map((l) => html`<option value="${l.id}" ${l.id === h.lesson && 'selected'}>${l.date.split('-').reverse().join('/')} ${l.title}</option>`)}</select></label></div>
    <label>Hướng dẫn<textarea id="h-ins" name="instructions" rows="4" maxlength="20000">${h.instructions}</textarea></label>
    <div class="field">File đề bài<div id="kept"></div>${filePick('h-files', 'Chọn file đề bài')}</div>
    <h2 style="margin-top:12px">Câu hỏi</h2><p class="soft">Có thể để trống nếu trò chỉ cần nộp ảnh hoặc link. Bài chỉ gồm trắc nghiệm và điền từ sẽ được chấm tự động.</p>
    <div class="build" id="build"></div><div class="row"><button type="button" data-add="choice">Thêm trắc nghiệm</button><button type="button" data-add="fill">Thêm điền từ</button><button type="button" data-add="essay">Thêm tự luận</button></div>
    <p class="error" role="alert"></p><div class="row"><button class="main">${id ? 'Lưu' : 'Giao bài'}</button><a class="btn" href="${id ? `#bai-${id}` : lessonId ? `#buoi-${lessonId}` : '#bai-tap'}">Hủy</a>${id && html`<button type="button" class="danger" id="del" style="margin-left:auto">Xóa bài tập</button>`}</div></form>`);
  const box = $('#build'), NAME = { choice: 'trắc nghiệm', fill: 'điền từ', essay: 'tự luận' }, ed = fileEditor($('#kept'), h.files || []);
  const draw = () => {
    box.innerHTML = put(qs.map((x, i) => html`<div data-i="${i}"><div class="row"><h3 style="margin-right:auto">Câu ${i + 1}, ${NAME[x.type]}</h3><button type="button" data-do="up" ${!i && 'disabled'}>Lên</button><button type="button" data-do="down" ${i === qs.length - 1 && 'disabled'}>Xuống</button><button type="button" class="danger" data-do="del">Xóa</button></div>
      <label>Đề bài<textarea id="p-${x.id}" data-f="prompt" rows="2" style="min-height:72px" maxlength="5000">${x.prompt}</textarea></label>
      ${x.type === 'choice' && html`<div class="field">Lựa chọn<small>Chọn nút tròn cạnh đáp án đúng.</small>${x.options.map((o, j) => html`<div class="o"><input type="radio" id="r-${x.id}-${j}" name="a-${x.id}" value="${j}" ${x.answer === j && 'checked'} aria-label="Lựa chọn ${j + 1} là đáp án đúng"><input id="o-${x.id}-${j}" data-o="${j}" value="${o}" maxlength="500" aria-label="Lựa chọn ${j + 1}">${x.options.length > 2 && html`<button type="button" data-rm="${j}" aria-label="Bỏ lựa chọn ${j + 1}">Bỏ</button>`}</div>`)}</div>${x.options.length < 8 && html`<div><button type="button" data-do="opt">Thêm lựa chọn</button></div>`}`}
      ${x.type === 'fill' && html`<label>Đáp án<small>Nhiều cách viết đúng thì ngăn bằng dấu |, ví dụ: don't | do not. Không phân biệt hoa thường.</small><input id="a-${x.id}" data-f="answer" value="${x.answer}" maxlength="500"></label>`}</div>`));
  };
  draw();
  const at = (e) => qs[Number(e.target.closest('[data-i]')?.dataset.i)];
  box.addEventListener('input', (e) => { const x = at(e), d = e.target.dataset; if (d.f) x[d.f] = e.target.value; else if (d.o) x.options[d.o] = e.target.value; else if (e.target.type === 'radio') x.answer = Number(e.target.value); });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const x = at(e), i = qs.indexOf(x);
    if (b.dataset.rm) { const j = Number(b.dataset.rm); x.options.splice(j, 1); if (x.answer === j) x.answer = null; else if (x.answer > j) x.answer--; }
    if (b.dataset.do === 'opt') x.options.push('');
    if (b.dataset.do === 'del') qs.splice(i, 1);
    if (b.dataset.do === 'up') qs.splice(i - 1, 0, ...qs.splice(i, 1));
    if (b.dataset.do === 'down') qs.splice(i + 1, 0, ...qs.splice(i, 1));
    draw();
  });
  $$('[data-add]').forEach((b) => b.addEventListener('click', () => { const type = b.dataset.add, x = { id: newId(), type, prompt: '' }; if (type === 'choice') Object.assign(x, { options: ['', '', '', ''], answer: null }); if (type === 'fill') x.answer = ''; qs.push(x); draw(); $(`#p-${x.id}`).focus(); }));
  const hid = id || newId();
  onSubmit($('form', main), async (d) => {
    const questions = qs.map((x, i) => {
      const n = `câu ${i + 1}`, q = { id: x.id, type: x.type, prompt: need(x.prompt, `đề bài ${n}`) };
      if (x.type === 'choice') { q.options = x.options.map((o) => need(o, `lựa chọn của ${n}`)); if (!Number.isInteger(x.answer)) throw new Error(`Câu ${i + 1}: chưa chọn đáp án đúng.`); q.answer = x.answer; }
      if (x.type === 'fill') q.answer = need(x.answer, `đáp án ${n}`);
      return q;
    });
    const title = need(d.title, 'tên bài tập'); ed.kept.push(...await uploadAll($('#h-files')));
    await save('homework', hid, { title, due: d.due.slice(0, 16), lesson: d.lesson, instructions: d.instructions.trim(), questions, files: ed.kept });
    toast(id ? 'Đã lưu bài tập.' : 'Đã giao bài.'); go(`#bai-${hid}`);
  });
  $('#del')?.addEventListener('click', act(async () => {
    if (!await ask('Xóa bài tập này cùng bài làm và điểm của trò?', 'Xóa')) return;
    await drop('homework', id); toast('Đã xóa bài tập.'); go('#bai-tap');
  }));
}

/* ---------- Bài đã nộp ---------- */
const norm = (s) => String(s ?? '').normalize('NFC').toLowerCase().replace(/[‘’ʼ`]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().replace(/[.!?,;]+$/, '').trim();
/* true/false cho câu tự chấm, bỏ qua câu tự luận */
function marks(questions, answers) {
  const out = {};
  for (const x of questions) {
    if (x.type === 'choice') out[x.id] = answers[x.id] === x.answer;
    if (x.type === 'fill') out[x.id] = norm(answers[x.id]) !== '' && x.answer.split('|').some((a) => norm(a) === norm(answers[x.id]));
  }
  return out;
}
function answered(h, s, shown, grading) {
  const right = shown ? marks(h.questions, s.answers || {}) : {};
  return html`<ol class="qs">${h.questions.map((x, i) => {
    const a = s.answers?.[x.id], ok = right[x.id], c = s.comments?.[x.id];
    return html`<li><p class="ask">${i + 1}. ${x.prompt}</p>
      ${x.type === 'choice' && x.options.map((o, j) => html`<div class="opt ${shown && j === x.answer && 'right'} ${shown && j === a && a !== x.answer && 'wrong'}"><span>${o}</span>${j === a ? html`<span class="${shown ? (ok ? 'good' : 'red') : 'soft'}">${shown ? (ok ? 'Đã chọn, đúng' : 'Đã chọn, sai') : 'Đã chọn'}</span>` : shown && j === x.answer && html`<span class="good">Đáp án</span>`}</div>`)}
      ${x.type !== 'choice' && html`<div class="reply">${a || html`<span class="soft">Bỏ trống</span>`}</div>`}
      ${x.type === 'fill' && shown && html`<p>${ok ? html`<span class="good">Đúng</span>` : html`<span class="red">Sai.</span> Đáp án: <strong>${x.answer.split('|').map((t) => t.trim()).join(' hoặc ')}</strong>`}</p>`}
      ${grading ? html`<label class="small">Nhận xét câu này<input id="c-${x.id}" data-c="${x.id}" value="${c}" maxlength="5000"></label>` : c && html`<p class="note">${c}</p>`}</li>`;
  })}</ol>`;
}
const handed = (s, title) => (s.files?.length || s.link) && html`<section><h2>${title}</h2><div class="stack">${s.link && html`<p class="reply">${linked(s.link)}</p>`}${fileList(s.files)}</div></section>`;
function hwHead(h) {
  const l = find('lessons', h.lesson);
  return html`<p><a href="#bai-tap">Bài tập</a></p><div class="head" style="margin:8px 0 0"><h1>${h.title}</h1>${isT() && html`<a class="btn" href="#sua-bai-${h.id}">Sửa</a>`}</div>
  <p class="meta"><span>Hạn ${fmtDue(h.due)}</span>${l && html`<span>Buổi học: <a href="#buoi-${l.id}">${l.title}</a></span>`}</p>${h.instructions && html`<section>${prose(h.instructions)}</section>`}${!!h.files?.length && html`<section><h2>File đề bài</h2>${fileList(h.files)}</section>`}`;
}

/* ---------- Học trò làm bài ---------- */
let doing = null; // {id, status}: để biết khi nào cô trả bài hoặc bài được nộp ở máy khác
function doHomework(h) {
  const sid = `${h.id}-${me.id}`, s = find('submissions', sid); doing = { id: sid, status: s?.status || 'draft' };
  if (s && s.status !== 'draft') {
    editing = false;
    return show(html`${hwHead(h)}${s.status === 'graded' ? html`<div class="result"><span class="score">${fmtScore(s.score)}</span><div><p class="soft">Điểm trên thang 10${!!s.late && ', nộp trễ'}</p>${s.feedback && html`<p class="note">${s.feedback}</p>`}</div></div>` : html`<p class="empty-note" style="margin-top:24px"><b>Đã nộp lúc ${fmtDue(s.submittedAt)}${!!s.late && ' (trễ hạn)'}</b>Cô chấm xong, điểm và đáp án sẽ hiện ở đây.</p>`}
      ${!!h.questions.length && html`<section><h2>Bài làm</h2>${answered(h, s, s.status === 'graded')}</section>`}${handed(s, 'Bài làm đính kèm')}`);
  }
  editing = true;
  const KEY = `lop-nhap-${sid}`; let local = null; try { local = JSON.parse(store.get(KEY)); } catch { /* bản nháp hỏng thì bỏ */ }
  const answers = { ...(local?.answers || s?.answers || {}) }; let files = [...(s?.files || [])], linkText = local?.link ?? s?.link ?? '';
  show(html`${hwHead(h)}${(s?.feedback || Object.values(s?.comments || {}).some(Boolean)) && html`<div class="result" style="grid-template-columns:minmax(0,1fr)"><div><p class="soft">Cô trả bài để bạn làm lại</p><p class="note">${s.feedback}</p></div></div>`}
    <form>${!!h.questions.length && html`<section><h2>Câu hỏi</h2><ol class="qs">${h.questions.map((x, i) => html`<li><p class="ask" id="l-${x.id}">${i + 1}. ${x.prompt}</p>${s?.comments?.[x.id] && html`<p class="note">${s.comments[x.id]}</p>`}
      ${x.type === 'choice' && html`<div class="stack" style="gap:8px" role="radiogroup" aria-labelledby="l-${x.id}">${x.options.map((o, j) => html`<label class="opt"><input type="radio" id="q-${x.id}-${j}" name="${x.id}" value="${j}" ${answers[x.id] === j && 'checked'}><span>${o}</span></label>`)}</div>`}
      ${x.type === 'fill' && html`<input id="q-${x.id}" name="${x.id}" value="${answers[x.id]}" maxlength="500" aria-labelledby="l-${x.id}" autocomplete="off" autocapitalize="none" spellcheck="false">`}
      ${x.type === 'essay' && html`<textarea id="q-${x.id}" name="${x.id}" rows="7" maxlength="20000" aria-labelledby="l-${x.id}">${answers[x.id]}</textarea>`}</li>`)}</ol></section>`}
    <section class="stack"><h2>Đính kèm</h2><label>Link bài làm<small>Ví dụ link ghi âm hoặc file trên Google Drive</small><input id="s-link" name="__link" maxlength="1000" value="${linkText}"></label><div class="field">Ảnh hoặc file<div id="mine"></div>${filePick('s-files', 'Chọn file bài làm')}</div></section>
    <div class="row bar"><span class="soft small" id="state">${s ? 'Đã lưu nháp' : 'Bài làm tự lưu khi bạn gõ'}</span><p class="error" role="alert"></p><button class="main">Nộp bài</button></div></form>`);
  const state = $('#state'), form = $('form', main), say = (t) => { if (form.isConnected) state.textContent = t; };
  let timer, dirty = false, chain = Promise.resolve(), sent = false;
  const push = (extra, keepalive) => send([set('submissions', sid, { answers: { ...answers }, link: linkText.trim(), files: [...files], ...extra })], keepalive);
  // Gõ tới đâu giữ trên máy tới đó; gửi lên server khi ngừng gõ một lúc, rời trang hoặc nộp bài
  const flush = (keepalive) => { clearTimeout(timer); chain = chain.then(async () => {
    if (!dirty || sent || (find('submissions', sid)?.status || 'draft') !== 'draft') return; dirty = false;
    try { await push({}, keepalive === true); if (!dirty) { store.set(KEY, ''); say('Đã lưu nháp'); } } catch (e) { dirty = true; say(`${e.message} Bài vẫn được giữ trên máy này.`); if (form.isConnected) timer = setTimeout(flush, 60000); }
  }); return chain; };
  const touch = () => { dirty = true; store.set(KEY, JSON.stringify({ answers, link: linkText })); say('Đã giữ trên máy này'); clearTimeout(timer); timer = setTimeout(flush, 20000); };
  leave = flush; if (local) { dirty = true; timer = setTimeout(flush, 3000); }
  form.addEventListener('input', (e) => { const n = e.target.name; if (!n) return; if (n === '__link') linkText = e.target.value; else answers[n] = e.target.type === 'radio' ? Number(e.target.value) : e.target.value; touch(); });
  const drawFiles = () => { $('#mine').innerHTML = put(fileList(files, true)); }; drawFiles();
  $('#mine').addEventListener('click', async (e) => { const id = e.target.dataset.delFile; if (!id || !await ask('Xóa file này?', 'Xóa')) return; files = files.filter((x) => x.id !== id); drawFiles(); dirty = true; await flush(); });
  const pick = $('#s-files'); let uploading = false;
  pick?.addEventListener('change', async () => { uploading = true; say('Đang tải file…'); try { files.push(...await uploadAll(pick)); drawFiles(); dirty = true; await flush(); } catch (x) { toast(x.message); say('File chưa tải được'); } uploading = false; });
  onSubmit(form, async () => {
    if (uploading) throw new Error('Đợi file tải xong đã nhé.');
    const blank = h.questions.filter((x) => answers[x.id] === undefined || answers[x.id] === '').length, extra = files.length || linkText.trim();
    if (blank === h.questions.length && !extra) throw new Error('Bài còn trống. Trả lời ít nhất một câu hoặc đính kèm bài làm nhé.');
    if (!await ask(blank ? `Còn ${blank} câu bỏ trống. Vẫn nộp?` : 'Nộp bài? Nộp rồi sẽ không sửa được nữa.', 'Nộp bài')) return;
    clearTimeout(timer); await chain; clearTimeout(timer);
    sent = true; try { await push({ status: 'submitted' }); } catch (e) { sent = false; throw e; }
    store.set(KEY, ''); const r = find('submissions', sid); toast(r?.status === 'graded' ? `Đã nộp. Điểm của bạn: ${fmtScore(r.score)}` : 'Đã nộp bài cho cô.'); route(); scrollTo(0, 0);
  });
}

/* ---------- Cô giáo xem và chấm ---------- */
function homework(id) {
  const h = find('homework', id); if (!h) { editing = false; return missing('Bài tập này không còn nữa.'); }
  if (!isT()) return doHomework(h);
  const u = pupil(), s = work(h), done = s && s.status !== 'draft'; editing = !!done; doing = { id: `${id}-${u?.id}`, status: s?.status || 'draft' };
  if (done) return grade(h, u, s);
  show(html`${hwHead(h)}<p class="empty-note" style="margin-top:24px"><b>${!u ? 'Học trò chưa vào lớp' : `${u.name} ${s ? 'đang làm bài' : 'chưa làm bài'}`}</b>${u ? 'Nộp xong, bài làm sẽ hiện ngay tại đây để cô chấm.' : html`<a href="#toi">Xem cách mời</a>`}</p>
    ${!!h.questions.length && html`<section><h2>Đề và đáp án</h2><ol class="qs">${h.questions.map((x, i) => html`<li><p class="ask">${i + 1}. ${x.prompt}</p>${x.type === 'choice' && x.options.map((o, j) => html`<div class="opt ${j === x.answer && 'right'}"><span>${o}</span>${j === x.answer && html`<span class="good">Đáp án</span>`}</div>`)}${x.type === 'fill' && html`<p>Đáp án: <strong>${x.answer}</strong></p>`}${x.type === 'essay' && html`<p class="soft">Tự luận, cô chấm</p>`}</li>`)}</ol></section>`}`);
}
function grade(h, u, s) {
  const m = Object.values(marks(h.questions, s.answers || {})), next = hwByDue().reverse().find((x) => x.id !== h.id && stateOf(x) === 'submitted');
  show(html`${hwHead(h)}<p class="empty-note" style="margin-top:24px"><b>${u.name} nộp lúc ${fmtDue(s.submittedAt)}${!!s.late && ' (trễ hạn)'}</b>${m.length ? `Câu tự chấm: đúng ${m.filter(Boolean).length}/${m.length}` : 'Cô xem bài rồi cho điểm bên dưới.'}</p>
    <form>${!!h.questions.length && html`<section><h2>Bài làm</h2>${answered(h, s, true, true)}</section>`}${handed(s, 'Bài làm đính kèm')}
    <section class="stack"><h2>Chấm bài</h2><label>Điểm (0–10)<input id="g-score" name="score" inputmode="decimal" autocomplete="off" value="${s.score == null ? '' : fmtScore(s.score)}" style="max-width:140px"></label><label>Nhận xét chung<textarea id="g-fb" name="feedback" maxlength="10000">${s.feedback}</textarea></label>
    <p class="error" role="alert"></p><div class="row"><button class="main">${next ? 'Lưu và chấm bài tiếp' : 'Lưu điểm'}</button><button type="button" id="back">Trả bài để làm lại</button></div></section></form>`);
  const notes = () => ({ feedback: $('#g-fb').value.trim(), comments: Object.fromEntries($$('[data-c]').map((i) => [i.dataset.c, i.value.trim()])) });
  onSubmit($('form', main), async (d) => {
    const raw = d.score.trim().replace(',', '.'), score = Number(raw); if (!raw || !(score >= 0 && score <= 10)) throw new Error('Nhập điểm từ 0 đến 10.');
    await patch('submissions', s.id, { status: 'graded', score: Math.round(score * 100) / 100, ...notes() });
    toast('Đã lưu điểm.'); go(next ? `#bai-${next.id}` : '#bai-tap');
  });
  $('#back').addEventListener('click', act(async () => { if (!await ask('Trả bài cho trò làm lại? Điểm hiện tại sẽ bị xóa, câu trả lời được giữ.', 'Trả bài')) return; await patch('submissions', s.id, { status: 'draft', ...notes() }); toast('Đã trả bài.'); go(`#bai-${h.id}`); }));
}

/* ---------- Luyện tập: bộ đề IELTS trong practice.js, chỉ học trò thấy. Bài viết thử lưu trên máy, không gửi cho cô ---------- */
const PARTS = [['w1', 'Writing Task 1', 'Tả biểu đồ, bảng, quy trình. 20 phút, ít nhất 150 từ.', 20, 150], ['w2', 'Writing Task 2', 'Viết bài luận. 40 phút, ít nhất 250 từ. Điểm nặng gấp đôi Task 1.', 40, 250], ['s1', 'Speaking Part 1', 'Hỏi đáp ngắn về bản thân. Mỗi câu nên nói 2–3 câu.'], ['s2', 'Speaking Part 2 và 3', 'Chuẩn bị 1 phút, nói 1–2 phút, rồi thảo luận sâu hơn.']];
const myPractice = () => { try { return JSON.parse(store.get('lop-luyen')) || {}; } catch { return {}; } };
const keepPractice = (id, x) => { const all = myPractice(); all[id] = { ...all[id], ...x }; store.set('lop-luyen', JSON.stringify(all)); };
const wordsIn = (s) => (s.match(/[^\s]*[\p{L}\p{N}][^\s]*/gu) || []).length;
const SERIES = ['#4a57b8', '#d6452c', '#1f9d7a'];
function figure(c) {
  const table = (head, rows) => html`<div class="scroll"><table class="data"><thead><tr>${head.map((x) => html`<th scope="col">${x}</th>`)}</tr></thead><tbody>${rows.map(([h, ...r]) => html`<tr><th scope="row">${h}</th>${r.map((x) => html`<td>${x}</td>`)}</tr>`)}</tbody></table></div>`;
  if (c.type === 'table') return html`<figure class="fig" lang="en">${table(c.head, c.rows)}</figure>`;
  if (c.type === 'steps') return html`<figure class="fig" lang="en"><ol class="steps">${c.steps.map((s) => html`<li>${s}</li>`)}</ol></figure>`;
  return html`<figure class="fig" lang="en"><figcaption>${c.unit}</figcaption><ul class="legend">${c.series.map(([s], k) => html`<li><i style="background:${SERIES[k]}"></i>${s}</li>`)}</ul><div class="plot"></div></figure>`;
}
/* Vẽ theo đúng cỡ khung hiện tại, nên kéo to thì biểu đồ rộng ra mà chữ không phình */
function plot(c, W, H) {
  const L = 30, B = 28, T = 20, pw = W - L - 6, ph = H - T - B, n = c.x.length, y = (v) => T + ph * (1 - v / c.max), unit = c.max > 30 ? 10 : 5, step = (ph * unit) / c.max < 14 ? unit * 2 : unit, line = c.type === 'line';
  const at = (i) => (line ? L + 18 + ((pw - 36) * i) / (n - 1) : L + (pw * (i + 0.5)) / n), bw = Math.min(30, pw / n / 4);
  const grid = Array.from({ length: Math.floor(c.max / step) + 1 }, (_, i) => `<line x1="${L}" x2="${W - 6}" y1="${y(i * step)}" y2="${y(i * step)}" stroke="${i ? '#ece6d4' : '#8b8da0'}"/><text x="${L - 7}" y="${y(i * step) + 4}" text-anchor="end">${i * step}</text>`).join('');
  const marks = c.series.map(([name, v], k) => {
    const tip = (i) => `<title>${esc(name)}, ${esc(c.x[i])}: ${v[i]}</title>`;
    if (line) return `<polyline points="${v.map((a, i) => `${at(i)},${y(a)}`).join(' ')}" fill="none" stroke="${SERIES[k]}" stroke-width="2.5" stroke-linejoin="round"/>${v.map((a, i) => `<g>${tip(i)}<circle cx="${at(i)}" cy="${y(a)}" r="12" fill="transparent"/><circle cx="${at(i)}" cy="${y(a)}" r="4.5" fill="${SERIES[k]}" stroke="#fff" stroke-width="2"/><text x="${at(i)}" y="${y(a) + (c.series.some(([, o]) => o[i] > a && o[i] - a < 8) ? 18 : -9)}" text-anchor="middle" class="v">${a}</text></g>`).join('')}`;
    return v.map((a, i) => { const x = at(i) + (k - 1) * (bw + 2) - bw / 2, t = y(a), r = Math.min(4, bw / 2); return `<g>${tip(i)}<path d="M${x} ${y(0)}V${t + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${y(0)}z" fill="${SERIES[k]}"/><text x="${x + bw / 2}" y="${t - 5}" text-anchor="middle" class="v">${a}</text></g>`; }).join('');
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.series.map(([s, v]) => `${s}: ${v.map((a, i) => `${c.x[i]} ${a}`).join(', ')}`).join('. '))}">${grid}${marks}${c.x.map((t, i) => `<text x="${at(i)}" y="${H - 8}" text-anchor="middle">${esc(t)}</text>`).join('')}</svg>`;
}
/* Bài mẫu Writing: gạch chân cụm hay dùng, bấm vào thì lời giải thích mở ra ngay dưới đoạn văn */
function marked(p) {
  const list = PHRASES[p.part], body = prose(p.answer); if (!list) return body;
  const at = new Map(list.flatMap(([forms], i) => forms.map((f) => [f, i]))), re = new RegExp(`\\b(${[...at.keys()].sort((a, b) => b.length - a.length).join('|')})\\b`, 'g');
  return new Html(body.s.replace(re, (t) => `<span class="ph" role="button" tabindex="0" aria-expanded="false" data-ph="${at.get(t)}">${t}</span>`));
}
function phrases(part) {
  const close = () => { $('.ph-note')?.remove(); $$('.ph[aria-expanded=true]').forEach((x) => x.setAttribute('aria-expanded', 'false')); };
  const toggle = (b) => {
    const was = b.getAttribute('aria-expanded') === 'true'; close(); if (was) return;
    const [, what, alt] = PHRASES[part][b.dataset.ph]; b.setAttribute('aria-expanded', 'true');
    b.closest('p').insertAdjacentHTML('afterend', put(html`<div class="ph-note" role="status" lang="vi"><b lang="en">${b.textContent}</b><p>${what}</p><p class="soft small">Có thể thay bằng</p><ul lang="en">${alt.map((x) => html`<li>${x}</li>`)}</ul></div>`));
    $('.ph-note').scrollIntoView({ block: 'nearest' });
  };
  $$('.ph').forEach((b) => { b.addEventListener('click', () => toggle(b)); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(b); } }); });
}
/* Thanh kéo giữa các khối. Cỡ đã chọn lưu trên máy, riêng cho màn rộng và màn hẹp; bấm đúp để về mặc định */
const grip = (axis, key, label) => html`<div class="grip ${axis} g-${key}" role="separator" tabindex="0" aria-orientation="${axis === 'x' ? 'vertical' : 'horizontal'}" aria-label="${label}" title="Kéo để đổi cỡ, bấm đúp để về mặc định" data-grip="${key}"></div>`;
function resizable(chart) {
  const box = $('.desk'), src = $('.src'), panes = $('.panes'), wide = () => box.clientWidth >= 680, name = (k) => `${wide() ? 'w' : 'n'}-${k}`;
  let size; try { size = JSON.parse(store.get('lop-desk')) || {}; } catch { size = {}; }
  const draw = () => { for (const k of ['top', 'a', 'b']) { const v = size[name(k)]; if (v == null) box.style.removeProperty(`--${k}`); else box.style.setProperty(`--${k}`, k === 'top' ? `${v}px` : `${v}%`); } box.classList.toggle('sized', size[name('top')] != null); };
  const keep = () => store.set('lop-desk', JSON.stringify(size)), lim = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)) * 10) / 10;
  const now = (k) => (k === 'top' ? src.offsetHeight : k === 'a' ? ($('.task', src).offsetWidth / src.offsetWidth) * 100 : wide() ? ($('.model:not([hidden])', box).offsetWidth / panes.offsetWidth) * 100 : ($('.model:not([hidden])', box).offsetHeight / panes.offsetHeight) * 100);
  const put2 = (k, v) => { size[name(k)] = k === 'top' ? lim(v, 90, Math.max(120, box.clientHeight - 250)) : lim(v, 20, k === 'a' ? 70 : 80); draw(); };
  $$('[data-grip]', box).forEach((g) => {
    const k = g.dataset.grip, across = () => k === 'a' || (k === 'b' && wide()), scale = () => (k === 'top' ? 1 : 100 / (k === 'a' ? src.offsetWidth : wide() ? panes.offsetWidth : panes.offsetHeight));
    g.addEventListener('pointerdown', (e) => {
      if (e.button) return; e.preventDefault(); g.focus({ preventScroll: true }); g.setPointerCapture(e.pointerId); g.classList.add('on');
      const from = now(k), at = across() ? e.clientX : e.clientY, move = (m) => put2(k, from + ((across() ? m.clientX : m.clientY) - at) * scale());
      const end = () => { g.removeEventListener('pointermove', move); g.classList.remove('on'); keep(); };
      g.addEventListener('pointermove', move); g.addEventListener('lostpointercapture', end, { once: true });
    });
    g.addEventListener('dblclick', () => { delete size[name(k)]; draw(); keep(); });
    g.addEventListener('keydown', (e) => { const n = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!n) return; e.preventDefault(); put2(k, now(k) + n * (k === 'top' ? 20 : 3)); keep(); });
  });
  draw(); let was = wide();
  const seen = new ResizeObserver(() => { if (wide() !== was) { was = wide(); draw(); } const f = $('.plot', box); if (f?.clientWidth && f.clientHeight) f.innerHTML = plot(chart, f.clientWidth, f.clientHeight); });
  seen.observe(box); if ($('.plot', box)) seen.observe($('.plot', box)); return () => seen.disconnect();
}
const askGrade = async (p, text) => readGrade((await call('/api/grade', { id: p.id, text })).grade);
/* Bài gần như chép bài mẫu thì điểm không nói lên khả năng thật */
function copied(text, model) {
  const grams = (s) => { const w = s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; return w.slice(4).map((_, i) => w.slice(i, i + 5).join(' ')); };
  const a = grams(text), m = new Set(grams(model)); return a.length > 0 && a.filter((x) => m.has(x)).length / a.length > 0.5;
}
const gradeView = (p, g, old, same) => html`<div class="total"><b>${g.overall.toFixed(1)}</b><div><strong>Band ước lượng</strong><p class="soft small">AI chấm để tham khảo, không thay giám khảo hay cô giáo.</p></div></div>
  ${old && html`<p class="note small">Bạn đã sửa bài sau lần chấm này. Bấm Chấm bài để chấm lại.</p>`}${same && html`<p class="note small">Bài gần giống bài mẫu, nên điểm này chưa phản ánh khả năng tự viết của bạn.</p>`}
  <dl class="crit">${CRITERIA[p.part].map((c, i) => html`<div><dt><span lang="en">${c}</span><b>${g.bands[i]}</b></dt><dd>${g.comments[i]}</dd></div>`)}</dl>
  ${!!g.good.length && html`<h3>Làm tốt</h3><ul class="plain">${g.good.map((x) => html`<li>${x}</li>`)}</ul>`}
  <h3>Cần sửa</h3>${g.fixes.length ? html`<ol class="fixes">${g.fixes.map((f) => html`<li><p lang="en"><del>${f.from}</del></p><p lang="en"><ins>${f.to}</ins></p><p class="soft small">${f.why}</p></li>`)}</ol>` : html`<p class="soft">Không có lỗi đáng kể.</p>`}
  ${!!g.next.length && html`<h3>Để lên band</h3><ul class="plain">${g.next.map((x) => html`<li>${x}</li>`)}</ul>`}`;
function practiceList() {
  if (isT()) return missing('Phần luyện tập dành cho học trò.');
  const mine = myPractice(), done = PRACTICE.filter((p) => mine[p.id]?.done).length;
  show(html`<div class="head" style="margin-bottom:8px"><h1>Luyện tập</h1><span class="goal">Mục tiêu 6.5</span></div><p class="soft">Tự làm trước, rồi mở bài mẫu để so. Đã luyện ${done}/${PRACTICE.length} bài.</p>
    ${PARTS.map(([k, t, what]) => html`<section><h2 style="margin-bottom:2px">${t}</h2><p class="soft small" style="margin-bottom:12px">${what}</p><ul class="list">${PRACTICE.filter((p) => p.part === k).map((p) => { const m = mine[p.id]; return html`<li><a class="item" href="#luyen-${p.id}">${icon(k[0] === 'w' ? 'pen' : 'mic')}<b lang="en">${p.title}</b><span class="small soft">${p.kind}</span><span class="end">${m?.done ? html`<span class="good">Đã luyện</span>` : m?.text ? 'Đang làm' : ''}</span></a></li>`; })}</ul></section>`)}`);
}
function practice(id) {
  const p = PRACTICE.find((x) => x.id === id); if (!p || isT()) return missing('Không tìm thấy bài luyện này.');
  const [, name, , mins, min] = PARTS.find(([k]) => k === p.part), W = p.part[0] === 'w', mine = myPractice()[id] || {}, next = PRACTICE[PRACTICE.indexOf(p) + 1];
  const qa = (title) => html`<section><h2>${title}</h2><p class="soft small" style="margin:-6px 0 12px">Tự nói câu trả lời thành tiếng trước, rồi bấm vào câu hỏi để xem câu mẫu.</p><div class="qa" lang="en">${p.qa.map(([q, a]) => html`<details><summary>${q}</summary><p>${a}</p></details>`)}</div></section>`;
  const study = html`${p.plan && html`<section><h2>Dàn ý</h2><ol class="plain">${p.plan.map((x) => html`<li>${x}</li>`)}</ol></section>`}
    <section><h2>Cụm từ nên học</h2><dl class="vocab">${p.words.map(([e, v]) => html`<div><dt lang="en">${e}</dt><dd>${v}</dd></div>`)}</dl></section>
    <section><h2>Điểm đáng học</h2><ul class="plain">${p.why.map((x) => html`<li>${x}</li>`)}</ul></section>`;
  const clock = (m, t) => html`<button type="button" data-clock="${m}">${icon('clock')}<span>${t}</span></button>`;
  /* Writing: đề, biểu đồ, bài mẫu và ô viết nằm gọn trong một màn hình; bài mẫu cuộn trong khung riêng */
  const desk = () => html`<div class="desk"><div class="bar1"><a href="#luyen-tap">Luyện tập</a><h1 lang="en">${p.title}</h1>${clock(mins, `Bấm giờ ${mins} phút`)}<button type="button" class="main" id="p-open" aria-expanded="false" aria-controls="p-pane">Xem bài mẫu</button></div>
      <div class="src f-${p.chart ? p.chart.type : 'only'}"><div class="task" lang="en">${prose(p.prompt)}</div>${p.chart && html`${grip('x', 'a', 'Đổi bề rộng đề và biểu đồ')}${figure(p.chart)}`}</div>${grip('y', 'top', 'Đổi chiều cao phần đề')}
      <div class="panes"><section class="pane model" id="p-pane" hidden aria-label="Bài mẫu"><h2>Bài mẫu</h2><div class="read" tabindex="0" lang="en">${marked(p)}</div><p class="soft small">${wordsIn(p.answer)} từ. Bấm cụm tô vàng để xem cách dùng và cụm thay thế.</p></section><section class="pane model" id="p-grade" hidden aria-label="Kết quả chấm"><div class="row"><h2 style="margin-right:auto">Kết quả chấm</h2><button type="button" class="mini" id="p-shut">Đóng</button></div><div class="read mark" tabindex="0" aria-live="polite"></div></section>${grip('x', 'b', 'Đổi bề rộng hai khung')}
        <section class="pane"><h2>Bài của bạn</h2><textarea id="p-text" rows="12" lang="en" spellcheck="false" aria-label="Bài viết của bạn">${mine.text || ''}</textarea><div class="row under"><p class="soft small" id="p-count"></p><button type="button" class="mini" id="p-last" hidden>Xem kết quả chấm</button><button type="button" id="p-mark">Chấm bài</button></div></section></div></div>
    <div id="p-model" hidden>${study}<p class="soft small" style="margin-top:24px">Bài mẫu tự soạn để luyện, nhắm mức 6.5–7, chưa qua giám khảo chấm.</p></div>`;
  const foot = html`<div class="row" style="margin-top:32px"><button type="button" id="p-done" aria-pressed="${String(!!mine.done)}"></button>${next && html`<a class="btn" href="#luyen-${next.id}">Bài tiếp theo</a>`}</div>`;
  if (W) { show(html`${desk()}${foot}`); main.className = 'work'; } else show(html`<p><a href="#luyen-tap">Luyện tập</a></p><div class="head" style="margin:8px 0 4px"><h1 lang="en">${p.title}</h1></div><p class="soft">${name} · ${p.kind}</p>
    ${p.prompt && html`<div lang="en" style="margin-top:16px">${prose(p.prompt)}</div>`}
    ${p.part === 's1' ? html`${qa('Câu hỏi')}${study}` : html`<section><div class="head" style="margin-bottom:12px"><h2 style="margin-right:auto">Ý chính của bạn</h2>${clock(1, 'Chuẩn bị 1 phút')}${clock(2, 'Nói 2 phút')}</div>
      <textarea id="p-text" rows="5" lang="en" spellcheck="false" aria-label="Ghi ý chính trước khi nói" placeholder="Ghi vài từ khóa thôi, đừng viết cả câu.">${mine.text || ''}</textarea><p class="soft small" id="p-count" style="margin-top:6px"></p></section>
      <p style="margin-top:20px"><button type="button" class="main" id="p-open" aria-expanded="false">Xem bài mẫu</button></p>
      <div id="p-model" hidden><section><h2>Bài mẫu</h2><div lang="en">${prose(p.answer)}</div><p class="soft small" style="margin-top:12px">${wordsIn(p.answer)} từ. Bài tự soạn để luyện, nhắm mức 6.5–7, chưa qua giám khảo chấm.</p></section>${study}</div>${p.qa && qa('Part 3: câu hỏi thảo luận')}`}
    ${foot}`);
  if (W) phrases(p.part);
  const settle = W && resizable(p.chart);
  const text = $('#p-text'), count = () => { const n = wordsIn(text.value); $('#p-count').innerHTML = `${W ? `${n} từ${n < min ? `, cần ít nhất ${min}` : ', đủ độ dài'}. ` : ''}<span>Lưu trên máy này, cô không thấy.</span>`; };
  text?.addEventListener('input', () => { keepPractice(id, { text: text.value.slice(0, 20000) }); count(); }); if (text) count();
  let mode = null;
  const view = (m) => {
    mode = m; const on = m === 'model', b = $('#p-open'); $('#p-model').hidden = !on; b.textContent = on ? 'Ẩn bài mẫu' : 'Xem bài mẫu'; b.setAttribute('aria-expanded', String(on));
    if (W) { $('#p-pane').hidden = !on; $('#p-grade').hidden = m !== 'grade'; $('.desk').classList.toggle('open', !!m); $('#p-last').hidden = m === 'grade' || !myPractice()[id]?.grade; scrollTo(0, 0); }
  };
  $('#p-open')?.addEventListener('click', () => view(mode === 'model' ? null : 'model'));
  if (W) {
    const draw = () => { const { grade: g, graded } = myPractice()[id] || {}; if (g) $('.mark').innerHTML = put(gradeView(p, g, graded !== text.value.trim(), copied(graded || '', p.answer))); };
    $('#p-shut').addEventListener('click', () => view(null)); $('#p-last').addEventListener('click', () => { draw(); view('grade'); }); $('#p-last').hidden = !mine.grade;
    $('#p-mark').addEventListener('click', act(async (b) => {
      const t = text.value.trim(); if (wordsIn(t) < 30) { text.focus(); throw new Error('Viết ít nhất 30 từ rồi hãy chấm nhé.'); } if (t.length > 8000) throw new Error('Bài dài quá, tối đa 8.000 ký tự.');
      b.textContent = 'Đang chấm…';
      try { const g = await askGrade(p, t); keepPractice(id, { grade: g, graded: t }); if (!b.isConnected) return; draw(); view('grade'); $('.mark').scrollTop = 0; } finally { b.textContent = 'Chấm bài'; }
    }));
  }
  const mark = (on) => { const b = $('#p-done'); b.textContent = on ? 'Đã luyện xong ✓' : 'Đánh dấu đã luyện'; b.setAttribute('aria-pressed', String(on)); };
  mark(!!mine.done); $('#p-done').addEventListener('click', () => { const on = !myPractice()[id]?.done; keepPractice(id, { done: on }); mark(on); });
  let timer; const label = (b, t) => { $('span', b).textContent = t; }, clocks = $$('[data-clock]').map((b) => [b, $('span', b).textContent]);
  const stop = () => { clearInterval(timer); timer = null; clocks.forEach(([b, t]) => { label(b, t); b.classList.remove('run'); }); };
  clocks.forEach(([b]) => b.addEventListener('click', () => {
    const was = b.classList.contains('run'); stop(); if (was) return;
    const end = Date.now() + b.dataset.clock * 60e3, tick = () => { const s = Math.ceil((end - Date.now()) / 1000); if (s <= 0) { stop(); toast('Hết giờ.'); } else label(b, `Còn ${Math.floor(s / 60)}:${pad(s % 60)}, bấm để dừng`); };
    b.classList.add('run'); tick(); timer = setInterval(tick, 500);
  }));
  leave = (hidden) => { if (!hidden) { clearInterval(timer); if (settle) settle(); } };
}

/* ---------- Kết quả: mỗi bài có điểm là một bông hoa, càng cao điểm hoa càng cao ---------- */
function results() {
  const all = hwByDue().reverse(), done = all.filter((h) => stateOf(h) !== 'draft'), g = done.filter((h) => stateOf(h) === 'graded'), last = g.slice(-10);
  const avg = g.length ? fmtScore(Math.round((g.reduce((n, h) => n + work(h).score, 0) / g.length) * 10) / 10) : '–', COLOR = ['#f15d41', '#ffb52e', '#7b8be0'];
  show(html`<div class="head"><h1>Vườn điểm${isT() && pupil() && ` của ${pupil().name}`}</h1></div>
    <div class="nums wide"><p>${icon('chart')}<b>${avg}</b><span>Điểm trung bình</span></p><p>${icon('task')}<b>${done.length}/${all.length}</b><span>Bài đã nộp</span></p><p>${icon('clock')}<b>${done.filter((h) => work(h).late).length}</b><span>Bài nộp trễ</span></p></div>
    ${last.length ? html`<div class="garden">${FLAGS}${last.map((h, i) => html`<a href="#bai-${h.id}" aria-label="${h.title}: ${fmtScore(work(h).score)} điểm"><b>${fmtScore(work(h).score)}</b><svg viewBox="0 0 60 62" aria-hidden="true"><path d="M30 62C6 62-2 42 2 10l14 14L30 0l14 24 14-14c4 32-4 52-28 52z" fill="${COLOR[i % 3]}"/><path d="M30 62c-12-12-13-40 0-62 13 22 12 50 0 62z" fill="#fff" opacity=".28"/></svg><i style="height:${Math.round(work(h).score * 15 + 10)}px"></i></a>`)}</div>
      <section><h2>Các bài đã có điểm</h2>${hwList([...g].reverse())}</section>` : html`<p class="empty-note"><b>Vườn chưa có hoa</b>Mỗi bài tập được chấm sẽ mọc một bông, điểm càng cao hoa càng cao.</p>`}`);
}
function profile() {
  const T = isT(), other = holder(T ? 'student' : 'teacher');
  show(html`<div class="head"><h1>${me.name}</h1><button type="button" id="leave">Đổi vai</button></div><p class="soft">${T ? 'Cô giáo' : 'Học trò'}</p>
    <section><h2>Đổi tên hiển thị</h2><form class="row" id="f-me"><input id="mn" name="name" value="${me.name}" required maxlength="80" aria-label="Tên hiển thị" style="flex:1 1 220px"><button>Lưu</button><p class="error" role="alert"></p></form></section>
    <section><h2>Đổi tên lớp</h2><form class="row" id="f-class"><input id="cn" name="name" value="${className()}" required maxlength="80" aria-label="Tên lớp" style="flex:1 1 220px"><button>Lưu</button><p class="error" role="alert"></p></form></section>
    ${!open && html`<section><h2>Link vào lớp</h2><div class="stack"><p>Ai có link là vào được, nên chỉ gửi riêng cho đúng người. Nếu link bị lộ, tạo link mới: link cũ và các máy đang dùng link cũ hết hiệu lực ngay.</p>
      <div class="row"><button type="button" data-link="${me.id}">Tạo link mới cho tôi</button>${T && html`<button type="button" data-link="student">Tạo link mới cho ${other?.name || 'học trò'}</button>`}</div><div id="newlink"></div></div></section>`}`);
  onSubmit($('#f-me'), async (d) => { await patch('members', me.id, { name: need(d.name, 'tên') }); toast('Đã đổi tên.'); });
  onSubmit($('#f-class'), async (d) => { await save('class', 'info', { name: need(d.name, 'tên lớp') }); toast('Đã đổi tên lớp.'); });
  $('#leave').addEventListener('click', act(async () => { await call('/api/choose', { role: null }); opened = false; rev = -1; location.hash = ''; await start(); }));
  $$('[data-link]').forEach((b) => b.addEventListener('click', act(async () => {
    const mine = b.dataset.link === me.id; if (!await ask(mine ? 'Tạo link mới cho bạn? Các máy khác của bạn phải mở lại bằng link mới.' : 'Tạo link mới cho học trò? Link cũ hết hiệu lực ngay, bạn cần gửi lại link mới.', 'Tạo link mới')) return;
    const { path } = await call('/api/link', { role: b.dataset.link }), url = location.origin + path;
    $('#newlink').innerHTML = put(html`<label>Link mới, chỉ hiện một lần này<input id="nl" readonly value="${url}"></label><button type="button" id="cp" style="margin-top:10px">Sao chép</button>`);
    $('#cp').addEventListener('click', () => navigator.clipboard.writeText(url).then(() => toast('Đã sao chép.'), () => $('#nl').select()));
  })));
}

/* ---------- Điều hướng ---------- */
/* [mẫu hash, hàm vẽ, mục menu, chỉ cô giáo, đang nhập liệu (không vẽ lại khi có dữ liệu mới)] */
const ID = '([a-z0-9]{12,16})';
const ROUTES = [
  [/^#buoi-moi(?:-(\d{4}-\d\d-\d\d))?$/, (d) => lessonForm(null, d), '#lich', 0, 1], [`^#sua-buoi-${ID}$`, lessonForm, '#lich', 0, 1], [`^#buoi-${ID}$`, lesson, '#lich'],
  [/^#bai-tap$/, homeworkList, '#bai-tap'], [`^#giao-bai(?:-${ID})?$`, (l) => homeworkForm(null, l), '#bai-tap', 1, 1], [`^#sua-bai-${ID}$`, homeworkForm, '#bai-tap', 1, 1],
  [`^#bai-${ID}$`, homework, '#bai-tap'], [/^#luyen-tap$/, practiceList, '#luyen-tap'], [/^#luyen-([a-z0-9]+(?:-[a-z0-9]+)+)$/, practice, '#luyen-tap', 0, 1], [/^#ket-qua$/, results, '#ket-qua'], [/^#toi$/, profile, '#toi', 0, 1],
].map(([p, ...r]) => [new RegExp(p), ...r]);
let editing = false, leave = null, lastHash = null, active = '#lich';
function route() {
  if (leave) { leave(); leave = null; }
  me = holder(role) || null; doing = null; document.title = className(); if (!me) { editing = true; return gate(); }
  const h = location.hash || '#lich'; let hit = [null, calendar, '#lich'], args = [];
  for (const r of ROUTES) { const x = r[0].exec(h); if (x && (!r[3] || isT())) { hit = r; args = x.slice(1); break; } }
  editing = !!hit[4]; active = hit[2]; nav(active); hit[1](...args);
  if (h !== lastHash) { scrollTo(0, 0); lastHash = h; }
}
/* Dữ liệu mới từ người khác: vẽ lại trang xem, không đụng vào form đang gõ */
let queued = false;
function changed() {
  if (queued) return; queued = true;
  requestAnimationFrame(() => {
    queued = false; if (!me) return; nav(active);
    if (!editing || (doing && (find('submissions', doing.id)?.status || 'draft') !== doing.status)) { const y = scrollY; route(); scrollTo(0, y); }
  });
}

/* ---------- Đồng bộ ---------- */
/* Kho dữ liệu có hạn mức lượt đọc, nên chỉ hỏi khi trang đang được dùng: lúc mở lại, và mỗi phút nếu vừa có thao tác */
let opened = false, touched = Date.now(), asking = false;
async function refresh(age) {
  if (asking || !opened || !role || document.hidden || Date.now() - seenAt < age) return; asking = true;
  try { take(await call('/api/state')); } catch (e) { if (e.status === 401) { opened = false; outside(e); } }
  asking = false;
}
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = Date.now(); }, { passive: true });
setInterval(() => { if (Date.now() - touched < 5 * 60e3) refresh(55e3); }, 60e3);
addEventListener('focus', () => refresh(15e3));
document.addEventListener('visibilitychange', () => { if (document.hidden) leave?.(true); else refresh(15e3); });
addEventListener('hashchange', () => { if (opened) { route(); refresh(30e3); } });

async function start() {
  if (location.hash === '#link-sai') { history.replaceState(null, '', '/'); return locked('Link này không đúng hoặc đã được đổi. Bạn xin lại link mới nhé.'); }
  try { take(await call('/api/state')); opened = true; route(); }
  catch (e) { if (e.status === 401) outside(e); else { show(html`<p class="empty-note"><b>${e.message}</b><button type="button" id="again" style="margin-top:12px">Thử lại</button></p>`); $('#again').addEventListener('click', start); } }
}
start();

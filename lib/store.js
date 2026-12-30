/* Kho dữ liệu: một file JSON trong Vercel Blob (riêng tư), ghi có điều kiện theo ETag để không đè lên nhau.
   Chạy trên máy (không có Blob) thì dùng thư mục .data/. */
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BlobPreconditionFailedError, del, get, issueSignedToken, presignUrl, put } from '@vercel/blob';

const FILE = 'data/class.json';
const onBlob = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
export const LOCAL = path.resolve(process.env.LOCAL_DATA || '.data');
if (!onBlob && process.env.VERCEL) throw new Error('Chưa nối Vercel Blob với project.');

export class Conflict extends Error {}

export async function read() {
  if (!onBlob) {
    try { const raw = await readFile(path.join(LOCAL, 'class.json'), 'utf8'); return { state: JSON.parse(raw), etag: String(JSON.parse(raw).rev) }; }
    catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  }
  const r = await get(FILE, { access: 'private', useCache: false }); // đọc thẳng từ kho, không qua CDN
  if (!r) return null;
  return { state: JSON.parse(await new Response(r.stream).text()), etag: r.blob.etag.replace(/^W\//, '') };
}

let lock = Promise.resolve();
export async function write(state, etag) {
  const body = JSON.stringify(state);
  if (!onBlob) {
    const run = lock.then(async () => {
      const now = await read(); if ((now?.etag ?? null) !== etag) throw new Conflict();
      await mkdir(LOCAL, { recursive: true }); const tmp = path.join(LOCAL, `${randomBytes(6).toString('hex')}.tmp`);
      await writeFile(tmp, body); await rename(tmp, path.join(LOCAL, 'class.json'));
    });
    lock = run.catch(() => {}); return run;
  }
  try {
    await put(FILE, body, { access: 'private', contentType: 'application/json', cacheControlMaxAge: 60, ...(etag ? { allowOverwrite: true, ifMatch: etag } : {}) });
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || (!etag && /already exists/i.test(e.message))) throw new Conflict();
    throw e;
  }
}

/* File đính kèm: trình duyệt tải thẳng lên và xuống từ Blob bằng link ký sẵn, không đi qua server */
export async function uploadUrl(id, size) {
  if (!onBlob) return `/local/${encodeURIComponent(id)}`;
  const validUntil = Date.now() + 30 * 60e3;
  const token = await issueSignedToken({ pathname: id, operations: ['put'], maximumSizeInBytes: size, validUntil });
  return (await presignUrl(token, { operation: 'put', pathname: id, access: 'private', maximumSizeInBytes: size, validUntil })).presignedUrl;
}
export async function downloadUrl(id) {
  if (!onBlob) return `/local/${encodeURIComponent(id)}`;
  const validUntil = Date.now() + 60 * 60e3;
  const token = await issueSignedToken({ pathname: id, operations: ['get'], validUntil });
  return (await presignUrl(token, { operation: 'get', pathname: id, access: 'private', validUntil })).presignedUrl;
}
export async function removeFiles(ids) {
  if (!ids.length) return;
  try { if (onBlob) await del(ids); else await Promise.all(ids.map((id) => rm(path.join(LOCAL, encodeURIComponent(id)), { force: true }))); }
  catch (e) { console.error('Không xóa được file', e); } // file mồ côi không ảnh hưởng dữ liệu lớp
}

import { randomBytes } from 'node:crypto';
import { Bad, MAX_FILE } from '../lib/class.js';
import { body, handle, json, session } from '../lib/http.js';
import { uploadUrl } from '../lib/store.js';

export const POST = handle(async (request) => {
  const { name, size } = await body(request); await session(request);
  if (!Number.isInteger(size) || size < 1 || size > MAX_FILE) throw new Bad('Mỗi file tối đa 50 MB.');
  const safe = String(name).normalize('NFC').replace(/[^\p{L}\p{N}. _-]/gu, '_').replace(/^\.+/, '_').slice(-120).trim() || 'file';
  const id = `files/${randomBytes(12).toString('hex')}/${safe}`;
  return json({ id, url: await uploadUrl(id, size) });
});

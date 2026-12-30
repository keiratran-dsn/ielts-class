import { Bad, fileIds } from '../lib/class.js';
import { handle, session } from '../lib/http.js';
import { downloadUrl } from '../lib/store.js';

export const GET = handle(async (request) => {
  const id = new URL(request.url).searchParams.get('id'), { state } = await session(request);
  if (!fileIds(state).has(id)) throw new Bad('Không tìm thấy file.', 404);
  return new Response(null, { status: 302, headers: { Location: await downloadUrl(id), 'Cache-Control': 'private, max-age=1800' } });
});

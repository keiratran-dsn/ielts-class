import { view } from '../lib/class.js';
import { apply, body, change, entry, handle, json, nowVN, session } from '../lib/http.js';

export const GET = handle(async (request) => { const { state, role } = await session(request); return json({ role, entry: entry(), ...view(state, role) }); });
export const POST = handle(async (request) => {
  const { ops } = await body(request), { state, role } = await change(request, (s, r) => apply(s, r, ops, nowVN()));
  return json({ role, entry: entry(), ...view(state, role) });
});

import assert from 'node:assert';
import { handle } from './_core.js';
const env = { STRIPE_KEY: 'rk_test', SIGNING_SECRET: 'x'.repeat(40), GOOGLE_CLIENT_ID: 'gid.apps.googleusercontent.com' };
const now = Math.floor(Date.now() / 1000);
const tok = n => `h.${n}.s`;
const G = {
  good: { aud: env.GOOGLE_CLIENT_ID, iss: 'https://accounts.google.com', email: 'Moi@Gmail.com', email_verified: 'true', exp: String(now + 600) },
  other: { aud: 'autre-site', iss: 'accounts.google.com', email: 'moi@gmail.com', email_verified: 'true', exp: String(now + 600) },
  unverified: { aud: env.GOOGLE_CLIENT_ID, iss: 'accounts.google.com', email: 'moi@gmail.com', email_verified: 'false', exp: String(now + 600) },
  old: { aud: env.GOOGLE_CLIENT_ID, iss: 'accounts.google.com', email: 'moi@gmail.com', email_verified: 'true', exp: String(now - 5) },
  nosub: { aud: env.GOOGLE_CLIENT_ID, iss: 'accounts.google.com', email: 'vide@gmail.com', email_verified: 'true', exp: String(now + 600) },
};
const S = {
  'customers?limit=20&email=moi%40gmail.com': { data: [{ id: 'cus_OLD111' }, { id: 'cus_NEW222' }] },
  'customers?limit=20&email=vide%40gmail.com': { data: [{ id: 'cus_NONE33' }] },
  'subscriptions?status=all&limit=20&customer=cus_OLD111': { data: [{ status: 'canceled', items: { data: [{ price: { id: 'price_1UoTgC1slgh3nGtxccf26qFt' }, current_period_end: now + 9e6 }] } }] },
  'subscriptions?status=all&limit=20&customer=cus_NEW222': { data: [{ status: 'active', items: { data: [{ price: { id: 'price_1UoTjj1slgh3nGtxa6i8LPHB' }, current_period_end: now + 1e6 }] } }] },
  'subscriptions?status=all&limit=20&customer=cus_NONE33': { data: [] },
};
globalThis.fetch = async (url, o) => {
  const g = /tokeninfo\?id_token=h\.(\w+)\.s/.exec(url);
  if (g) return G[g[1]] ? new Response(JSON.stringify(G[g[1]])) : new Response('{"error":"invalid_token"}', { status: 400 });
  assert.equal(o.headers.Authorization, 'Bearer rk_test');
  const k = url.replace('https://api.stripe.com/v1/', '');
  return S[k] ? new Response(JSON.stringify(S[k])) : new Response('{"error":{"message":"no"}}', { status: 404 });
};
const call = async (body, e = env) => { const r = await handle(new Request('https://x/api/google', { method: 'POST', headers: { Origin: 'https://novazone-pi.vercel.app' }, body: JSON.stringify(body) }), e, 'google'); return [r.status, await r.json(), r.headers]; };
let [s, d, h] = await call({ credential: tok('good') });
assert.equal(s, 200); assert.equal(d.active, true); assert.equal(d.plan, 'annee'); assert.equal(d.email, 'moi@gmail.com'); assert.match(d.key, /^cus_NEW222\./);
assert.equal(h.get('access-control-allow-origin'), 'https://novazone-pi.vercel.app');
// la clé obtenue par Google marche pour /status
const st = await handle(new Request('https://x/api/status', { method: 'POST', body: JSON.stringify({ key: d.key }) }), env, 'status');
assert.equal((await st.json()).plan, 'annee');
for (const bad of ['other', 'unverified', 'old', 'fake']) { [s] = await call({ credential: tok(bad) }); assert.equal(s, 401, bad); }
[s] = await call({ credential: 'pas un jeton' }); assert.equal(s, 400);
[s, d] = await call({ credential: tok('nosub') }); assert.equal(s, 200); assert.equal(d.active, false); assert.equal(d.key, undefined);
[s, d] = await call({ credential: tok('good') }, { STRIPE_KEY: 'rk_test' }); assert.equal(s, 500); assert.equal(d.error, 'config');
console.log('google tests OK');

import assert from 'node:assert';
import { handle } from './_core.js';
const env = { STRIPE_KEY: 'rk_test', SIGNING_SECRET: 'x'.repeat(40), FIREBASE_KEY: 'fbkey' };
const now = Math.floor(Date.now() / 1000);
const U = { good: { email: 'Moi@gmail.com', emailVerified: true }, unverified: { email: 'moi@gmail.com', emailVerified: false }, nosub: { email: 'vide@gmail.com', emailVerified: true } };
let stripeCalls = 0;
globalThis.fetch = async (url, o) => {
  if (url === 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=fbkey') {
    const u = U[JSON.parse(o.body).idToken.split('.')[1]];
    return u ? new Response(JSON.stringify({ users: [u] })) : new Response('{"error":{"message":"INVALID_ID_TOKEN"}}', { status: 400 });
  }
  stripeCalls++;
  if (url.includes('customers?')) return new Response(JSON.stringify({ data: url.endsWith('email=moi%40gmail.com') ? [{ id: 'cus_MOI111' }] : [] }));
  return new Response(JSON.stringify({ data: [{ status: 'active', items: { data: [{ price: { id: 'price_1UoTjj1slgh3nGtxa6i8LPHB' }, current_period_end: now + 1e6 }] } }] }));
};
const call = async (t, e = env) => { const r = await handle(new Request('https://x/api/account', { method: 'POST', body: JSON.stringify({ idToken: t }) }), e, 'account'); return [r.status, await r.json()]; };
let [s, d] = await call('h.unverified.s');
assert.equal(s, 200); assert.equal(d.active, false); assert.equal(d.unverified, true); assert.equal(d.key, undefined); assert.equal(stripeCalls, 0);
[s, d] = await call('h.good.s'); assert.equal(d.active, true); assert.match(d.key, /^cus_MOI111\./); assert.equal(d.email, 'moi@gmail.com');
[s, d] = await call('h.nosub.s'); assert.equal(s, 200); assert.equal(d.active, false); assert.equal(d.key, undefined);
[s] = await call('h.fake.s'); assert.equal(s, 401);
[s] = await call('pas un jeton'); assert.equal(s, 400);
// deux abonnements actifs : la formule la plus complète gagne, même si elle finit avant
globalThis.fetch = async url => url.includes('lookup') ? new Response(JSON.stringify({ users: [U.good] })) : new Response(JSON.stringify(url.includes('customers?') ? { data: [{ id: 'cus_MOI111' }] } : { data: ['price_1UoTjj1slgh3nGtxa6i8LPHB', 'price_1UoTgC1slgh3nGtxccf26qFt'].map((id, i) => ({ status: 'active', items: { data: [{ price: { id }, current_period_end: now + 1e5 * (i + 1) }] } })) }));
[s, d] = await call('h.good.s'); assert.equal(d.plan, 'annee');
console.log('account tests OK');

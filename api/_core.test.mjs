import assert from 'node:assert';
import { handle } from './_core.js';
const w = { fetch: (req, env) => handle(req, env, new URL(req.url).pathname.split('/').pop()) };
const env = { STRIPE_KEY: 'rk_test', SIGNING_SECRET: 'x'.repeat(40) };
const now = Math.floor(Date.now()/1000);
const DB = {
  'checkout/sessions/cs_live_GOOD1234567': { status:'complete', mode:'subscription', customer:'cus_ABC123', created: now-60 },
  'checkout/sessions/cs_live_OLD12345678': { status:'complete', mode:'subscription', customer:'cus_ABC123', created: now-3*86400 },
  'checkout/sessions/cs_live_OPEN1234567': { status:'open', mode:'subscription', customer:null, created: now },
  'subscriptions?status=all&limit=20&customer=cus_ABC123': { data:[
    { status:'canceled', items:{data:[{price:{id:'price_1UoTjj1slgh3nGtxa6i8LPHB'}, current_period_end: now+999999}]} },
    { status:'active', cancel_at_period_end:true, items:{data:[{price:{id:'price_1UoTgC1slgh3nGtxccf26qFt'}, current_period_end: now+1000}]} } ]},
  'subscriptions?status=all&limit=20&customer=cus_NOSUB1': { data:[] },
};
globalThis.fetch = async (url, o) => { assert.equal(o.headers.Authorization, 'Bearer rk_test'); const k = url.replace('https://api.stripe.com/v1/',''); return DB[k] ? new Response(JSON.stringify(DB[k])) : new Response('{"error":{"message":"no"}}',{status:404}); };
const call = async (path, body, method='POST') => { const r = await w.fetch(new Request('https://api.x'+path, { method, headers:{Origin:'https://edoxxe27.github.io','content-type':'application/json'}, body: method==='POST'? JSON.stringify(body):undefined }), env); return [r.status, method==='OPTIONS'?null:await r.json(), r.headers]; };
let [s, d, h] = await call('/claim', { session_id:'cs_live_GOOD1234567' });
assert.equal(s,200); assert.equal(d.plan,'mois'); assert.equal(d.active,true); assert.equal(d.cancel,true); assert.equal(h.get('access-control-allow-origin'),'https://edoxxe27.github.io');
const key = d.key; assert.match(key, /^cus_ABC123\./);
[s, d] = await call('/status', { key }); assert.equal(s,200); assert.equal(d.plan,'mois'); assert.equal(d.until,(now+1000)*1000);
[s] = await call('/status', { key: key.slice(0,-2)+'AA' }); assert.equal(s,401);
[s] = await call('/status', { key: 'cus_NOSUB1.' + key.split('.')[1] }); assert.equal(s,401); // signature d'un autre client
[s] = await call('/claim', { session_id:'cs_live_OLD12345678' }); assert.equal(s,410);
[s] = await call('/claim', { session_id:'cs_live_OPEN1234567' }); assert.equal(s,402);
[s] = await call('/claim', { session_id:'cs_live_NOPE1234567' }); assert.equal(s,404);
[s] = await call('/claim', { session_id:'../customers' }); assert.equal(s,400);
[s] = await call('/status', {}, 'GET'); assert.equal(s,405);
[s] = await call('/status', {}, 'OPTIONS'); assert.equal(s,204);
const k2 = (await (await w.fetch(new Request('https://api.x/claim',{method:'POST',body:JSON.stringify({session_id:'cs_live_GOOD1234567'})}), env)).json()).key;
const noSecret = { STRIPE_KEY: 'rk_test' };
const r1 = await w.fetch(new Request('https://api.x/claim',{method:'POST',body:JSON.stringify({session_id:'cs_live_GOOD1234567'})}), noSecret);
const k3 = (await r1.json()).key; assert.ok(k3);
assert.equal((await w.fetch(new Request('https://api.x/status',{method:'POST',body:JSON.stringify({key:k3})}), noSecret)).status, 200);
assert.equal((await w.fetch(new Request('https://api.x/status',{method:'POST',body:JSON.stringify({key:k3})}), env)).status, 401);
assert.equal((await w.fetch(new Request('https://api.x/status',{method:'POST',body:'{}'}), {})).status, 500);
console.log('worker tests OK');

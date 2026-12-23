import assert from 'node:assert';
await import('../trades.js');
const { VR } = globalThis;
const jours = h => VR.parseOSMHours(h).map(x => x.text);
assert.deepEqual(jours('Mo-Fr 09:00-12:00, Sa 10:00-12:00'), [...Array(5).fill('9h – 12h'), '10h – 12h', 'Fermé']);
assert.equal(jours('Mo-Fr 09:00-12:00, We 14:00-18:00')[2], '9h – 12h, 14h – 18h');
assert.deepEqual(jours('Mo, Tu 09:00-12:00,14:00-18:00; Tu off; PH off').slice(0, 3), ['9h – 12h, 14h – 18h', 'Fermé', 'Fermé']);
assert.equal(VR.telHref('+33 4 77 12 34 56; +33 6 12 34 56 78'), 'tel:+33477123456');
// Mémoire pleine : le scan le plus ancien est retiré, la donnée du client est enregistrée
class Store { setItem(k, v) { const n = Object.entries(this).reduce((s, [a, b]) => s + (a === k ? 0 : b.length), v.length); if (n > 200) throw new Error('quota'); this[k] = v; } getItem(k) { return this[k] ?? null; } removeItem(k) { delete this[k]; } }
const s = globalThis.localStorage = new Store();
s.setItem('vr_scan3_2', JSON.stringify({ ts: 2, items: 'x'.repeat(60) }));
s.setItem('vr_scan3_1', JSON.stringify({ ts: 1, items: 'x'.repeat(60) }));
assert.equal(VR.save('vr_status', { a: 'y'.repeat(60) }), true);
assert.deepEqual(Object.keys(s).sort(), ['vr_scan3_2', 'vr_status']);
assert.equal(VR.save('vr_notes', 'z'.repeat(300)), false);
assert.ok(s.getItem('vr_status'));
console.log('trades tests OK');

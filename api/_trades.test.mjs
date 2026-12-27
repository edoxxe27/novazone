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
// Liens de maquette : aller-retour exact, plus courts, anciens liens toujours lisibles
const d = { i: 'n1234567890', n: 'Boulangerie « Été » 🥐', t: 'boulangerie', c: 'Roanne', a: '12 Rue Jean Jaurès, 42300', h: 'Mo-Fr 07:00-13:00,15:00-19:00; Sa 07:00-13:00; Su off', p: '+33 4 77 12 34 56', k: 'Boulangerie', s: 0, pr: 1, f: ['pmr', 'cb'], ll: [46.03512, -4.06812], g: ['https://a.fr/1.jpg'], x: { sl: 'Du pain\nde qualité' }, rv: [{ a: 'Léa', t: 'Top' }] };
const old = Buffer.from(JSON.stringify(d)).toString('base64url');
assert.deepEqual(VR.decodeSite('#' + VR.encodeSite(d)), d);
assert.deepEqual(VR.decodeSite(old), d);
assert.deepEqual(VR.decodeSite(VR.encodeSite({ n: 'A', t: 'cafe' })), { n: 'A', t: 'cafe' });
assert.equal(VR.decodeSite('-%%%'), null);
globalThis.location = { href: 'https://novazone-pi.vercel.app/index.html?x=1#p' };
const { g: _g, x: _x, rv: _rv, ...simple } = d;
assert.ok(VR.demoUrl(simple).length < 0.6 * ('https://novazone-pi.vercel.app/demo.html#' + Buffer.from(JSON.stringify(simple)).toString('base64url')).length);
// Photos fournies : seulement pour le bon commerce, dans la bonne ville
assert.equal(VR.shopOf({ n: 'Le Gaïa', t: 'cafe', c: 'Roanne' }).g.length, 7);
assert.equal(VR.shopOf({ n: 'Gaïa', t: 'cafe', c: 'Lyon' }).g.length, 0);
assert.equal(VR.shopOf({ n: 'Gaïa', t: 'coiffeur', c: 'Roanne' }).g.length, 0);
// Villes : 1 au total en gratuit, 5 nouvelles par mois en Éclaireur, une ville déjà ouverte reste ouverte
const A = VR.ACCESS, auj = new Date(2026, 5, 15).getTime(), avant = new Date(2026, 4, 30).getTime(), seen = (n, ts) => Array.from({ length: n }, (_, i) => ({ id: ts + '-' + i, ts }));
assert.equal(VR.cityAllowed('a', [], A.free, auj), true);
assert.equal(VR.cityAllowed('a', seen(1, avant), A.free, auj), false);
assert.equal(VR.cityAllowed(avant + '-0', seen(1, avant), A.free, auj), true);
assert.equal(VR.cityAllowed('a', seen(4, auj), A.mois, auj), true);
assert.equal(VR.cityAllowed('a', seen(5, auj), A.mois, auj), false);
assert.equal(VR.cityAllowed('a', seen(9, avant), A.mois, auj), true);
assert.equal(VR.cityAllowed('a', seen(99, auj), A.annee, auj), true);
// Maquette offerte : une seule, pour le commerce choisi ; une formule ouvre tout
assert.equal(VR.mockOpen('n1'), false);
s.vr_gift = '"n1"';
assert.equal(VR.mockOpen('n1'), true);
assert.equal(VR.mockOpen('n2'), false);
s.vr_key = 'k'; s.vr_pro = JSON.stringify({ plan: 'mois', until: Date.now() + 1e6 });
assert.equal(VR.mockOpen('n2'), true);
console.log('trades tests OK');

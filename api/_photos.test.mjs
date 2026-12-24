import assert from 'node:assert';
import dns from 'node:dns/promises';
import { about, account, declared, find, handle, keepFor } from './_photos.js';
dns.lookup = async () => [{ address: '93.184.215.14', family: 4 }];
const g = { name: 'Gaïa', city: 'Roanne', postcode: '42300' }, m = { name: 'La maison des filles', city: 'Roanne', postcode: '42300' };
// Vrais résultats de recherche : les bons
for (const t of ['Gaïa à Roanne - Roannais Tourisme', 'GAÏA 🗿🍸 (@gaia_roanne) • Instagram https://www.instagram.com/gaia_roanne/', 'x https://www.instagram.com/popular/ga%C3%AFa-roanne/', 'Gaïa, Roanne - Menu du restaurant']) assert.ok(about(t, g), t);
for (const t of ['La Maison des Filles (@lamaisondesfillesroanne) • Facebook', 'Avant / après https://www.facebook.com/lamaisondesfillesroanne/posts/1', 'La maison des filles : coiffeur à Roanne - Planity']) assert.ok(about(t, m), t);
// et ceux d'autres commerces
for (const t of ['Roanne. The Monkey : un nouveau Bar Lounge branché', 'Bar Gaia | Cantalupo in Sabina', 'GAIA Frankfurt - Rooftop bar', 'Gaia Rose (@gaiaroseofficial)', 'Gaïa https://x.fr/%E0%A4%A']) assert.ok(!about(t, g), t);
for (const t of ['Les meilleurs coiffeurs à Roanne 42300 - Planity', 'Maison Patrick Sérole - Coiffeur Roanne', 'La maison des filles Lyon']) assert.ok(!about(t, m), t);
assert.ok(!about('Boulangerie à Roanne', { name: 'La Boulangerie', city: 'Roanne' }), 'nom trop banal');
const ld = o => '<html><script type="application/ld+json">' + JSON.stringify(o) + '</script>';
const page = ld({ '@graph': [{ name: 'Gaïa', address: { addressLocality: 'Roanne' }, image: ['https://cdn.fr/1.webp', { url: 'https://cdn.fr/2.webp' }, 'http://cdn.fr/non.jpg'] }, { name: 'Autre bar', address: { addressLocality: 'Roanne' }, image: 'https://cdn.fr/autre.jpg' }] });
assert.deepEqual(declared(page + '<script type="application/ld+json">{cassé</script>', g), ['https://cdn.fr/1.webp', 'https://cdn.fr/2.webp']);
// Comptes : seulement un vrai compte, jamais une publication
assert.deepEqual(['@gaia_roanne', 'https://www.instagram.com/gaia_roanne/?hl=fr', 'https://www.instagram.com/p/C-0g/', 'https://www.instagram.com/explore', 'https://evil.com/x', ''].map(v => account(v, 'instagram')), ['gaia_roanne', 'gaia_roanne', '', '', '', '']);
assert.equal(account('https://fr-fr.facebook.com/lamaisondesfillesroanne', 'facebook'), 'lamaisondesfillesroanne');
assert.equal(declared('<html>', g), null);
assert.deepEqual(declared(ld({ name: 'Gaïa', address: 'Roanne', image: ['https://k.fr/images/vitrine/hero-home-artisan.jpg'] }), g), [], 'image générique');
const I = (title, url, imageUrl, w = 800, h = 600) => ({ title, url, imageUrl, imageWidth: w, imageHeight: h });
const IG = n => `https://s.cdninstagram.com/v/photo_numero_${n}.jpg?oe=6B325795`, c = u => ({ image_versions2: { candidates: [{ url: u }] } });
let calls = [], down = false, key = 'Bearer k';
const data = { 'instagram/user-posts': () => ({ items: [{ media_type: 1, ...c(IG(1)) }, { media_type: 2, ...c(IG('video')) }, { media_type: 8, carousel_media: [{ media_type: 1, ...c(IG(2)) }, { media_type: 2, ...c(IG('video2')) }] }] }),
  'facebook/profile-posts': () => ({ posts: [{ videoDetails: {}, images: ['https://s.xx.fbcdn.net/photo_facebook_1.avif?oe=6B325694'] }, { videoDetails: { id: 1 }, image: 'https://s.xx.fbcdn.net/video_facebook.jpg' }, { image: null }] }) };
globalThis.fetch = async (u, o) => {
  if (u === 'https://tourisme.fr/gaia') return new Response(page, { headers: { 'content-type': 'text/html' } });
  assert.ok(u.startsWith('https://api.firecrawl.dev/v2/'), 'page inattendue ' + u); assert.equal(o.headers.authorization, key);
  const q = JSON.parse(o.body);
  if (q.alexandria) { calls.push(q.alexandria.capability); if (down) return new Response('', { status: 500 }); return Response.json({ data: { alexandria: [{ data: data[q.alexandria.capability](q.alexandria.options) }] } }); }
  calls.push('search');
  return Response.json({ data: { images: [I('Gaïa à Roanne', 'https://tourisme.fr/gaia', 'https://cdn.fr/photo-officielle-800x520.webp'), I('Gaïa à Roanne', 'https://tourisme.fr/gaia', 'https://cdn.fr/photo-officielle.webp'), I('@gaia_roanne', 'https://www.instagram.com/gaia_roanne/', 'https://lookaside.instagram.com/seo/?media_id=1'), I('Gaïa à Roanne', 'https://tourisme.fr/gaia', 'https://cdn.fr/voisin/restaurant-d-a-cote.webp'), I('Gaïa Roanne', 'https://a.fr', 'https://a.fr/mini.jpg', 200, 200), I('Gaïa, bar à Roanne', 'https://www.le-pays.fr/x', 'https://img.le-pays.fr/p.jpg'), I('Gaia NYC', 'https://b.com', 'https://b.com/z.jpg')],
    web: [{ title: 'Gaïa Roanne', url: 'https://www.facebook.com/gaia.roanne' }, { title: 'Gaia Rose', url: 'https://www.facebook.com/gaiarose' }] } });
};
const base = ['https://cdn.fr/1.webp', 'https://cdn.fr/2.webp', 'https://cdn.fr/photo-officielle-800x520.webp', IG(1), IG(2), 'https://s.xx.fbcdn.net/photo_facebook_1.avif?oe=6B325694'];
assert.deepEqual(await find(g, 'k'), base);
assert.equal(calls.filter(x => x === 'search').length, 1, 'une seule recherche par commerce');
// Sans clé : recherche gratuite seulement, aucun appel aux outils payants
key = undefined; calls = []; assert.deepEqual(await find(g), base.slice(0, 3)); assert.deepEqual(calls, ['search']); key = 'Bearer k';
const err = console.error; console.error = () => {}; down = true; assert.equal((await find(g, 'k')).length, 3, 'une source en panne ne bloque pas'); down = false; console.error = err;
// Réponse gardée jusqu'à la veille de l'expiration des liens
assert.equal(keepFor([IG(1)], 0x6B325795 - 3 * 86400), 2 * 86400); assert.equal(keepFor([IG(1)], 0x6B325795), 0);
assert.equal(keepFor(['https://a.fr/x.jpg']), 604800); assert.equal(keepFor([]), 86400);
const req = (q, h = { 'sec-fetch-site': 'same-origin' }) => handle(new Request('https://x.fr/api/photos?' + q, { headers: h }));
calls = [];
process.env.FIRECRAWL_API_KEY = 'k';
assert.equal((await req('n=Gaïa&c=Roanne', { 'sec-fetch-site': 'cross-site', origin: 'https://voleur.fr' })).status, 403);
assert.equal((await req('n=Gaïa')).status, 400);
assert.equal(calls.length, 0);
const ok = await req('n=Gaïa&c=Roanne'); assert.equal((await ok.json()).photos.length, 6); assert.match(ok.headers.get('cache-control'), /s-maxage/);
const log = console.error; console.error = () => {}; globalThis.fetch = async () => new Response('', { status: 402 });
const ko = await req('n=Gaïa&c=Roanne'); console.error = log; assert.equal(ko.status, 502); assert.equal(ko.headers.get('cache-control'), 'no-store');
console.log('photos tests OK');

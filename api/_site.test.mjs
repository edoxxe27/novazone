import assert from 'node:assert';
import dns from 'node:dns/promises';
import { matches, check } from './_site.js';
const IPS = { 'interne.fr': '169.254.169.254', 'v6.fr': '::1' }; // les autres noms : adresse publique
dns.lookup = async h => [{ address: IPS[h] || '93.184.215.14', family: (IPS[h] || '').includes(':') ? 6 : 4 }];
const body = t => '<html><head><title>x</title></head><body>' + t + ' ' + 'lorem ipsum '.repeat(30) + '</body></html>';
const b = { name: 'Le Vieux Pressoir', city: 'Le Coteau', postcode: '42120', phone: '+33 4 77 12 34 56' };
assert.equal(matches(body('Le Vieux Pressoir, vins d’Anjou, 49000 Angers'), b), false, 'homonyme ailleurs');
assert.equal(matches(body('Restaurant Le Vieux Pressoir – 12 rue X, 42120 Le Coteau'), b), true, 'nom + code postal');
assert.equal(matches(body('Réservez au 04 77 12 34 56'), b), true, 'téléphone');
assert.equal(matches(body('Ce nom de domaine est à vendre. Le Vieux Pressoir Le Coteau'), b), false, 'parking');
assert.equal(matches('<p>Le Vieux Pressoir Le Coteau</p>', b), false, 'page vide');
assert.equal(matches(body('Pressoir du Coteau'), b), false, 'nom incomplet');
const pages = { 'https://bon.fr/': body('Le Vieux Pressoir 42120'), 'https://autre.fr/': body('autre chose') };
globalThis.fetch = async u => pages[u] ? new Response(pages[u], { headers: { 'content-type': 'text/html' } }) : Promise.reject(new Error('ENOTFOUND'));
const r = await check({ ...b, domains: ['autre.fr', 'bon.fr', 'absent.fr', 'http://evil', '127.0.0.1', 'x.internal'] });
assert.equal(r.hit, 'bon.fr'); assert.deepEqual(r.live.sort(), ['autre.fr', 'bon.fr']); assert.equal(r.n, 3);
import { fullNameDomain, subPages } from './_site.js';
assert.equal(fullNameDomain('madamepizza.fr', { name: 'Madame Pizza', city: 'Roanne' }), true);
assert.equal(fullNameDomain('dupont.fr', { name: 'Boulangerie Dupont', city: 'Roanne' }), false);
assert.deepEqual(subPages('<a href="/contact">c</a><a href="https://autre.fr/contact">x</a><a href="/mentions-legales">m</a>', 'https://oclos.fr/'), ['https://oclos.fr/contact', 'https://oclos.fr/mentions-legales']);
const pages2 = { 'https://oclos.fr/': body('O Clos des Amateurs, cave et bar <a href="/contact">Contact</a>'), 'https://oclos.fr/contact': body('12 rue X 42300 Roanne'), 'https://jsonly.fr/': '<html><body><div id="root"></div><script>app()</script></body></html>' };
globalThis.fetch = async u => pages2[u] ? new Response(pages2[u], { headers: { 'content-type': 'text/html' } }) : Promise.reject(new Error('ENOTFOUND'));
let r2 = await check({ name: "O'Clos des Amateurs", city: 'Roanne', postcode: '42300', domains: ['oclos.fr'] });
assert.equal(r2.hit, 'oclos.fr');
r2 = await check({ name: 'Js Only', city: 'Roanne', domains: ['jsonly.fr'] }); assert.equal(r2.hit, null); // nom trop court pour conclure
// Accents : entités HTML et pages en ISO-8859-1
assert.equal(matches(body('Bouch&eacute;e &#201;clair, 42300 Roanne'), { name: 'Bouchée Éclair', city: 'Roanne' }), true, 'entités');
// Redirections : suivies vers un site public, jamais vers une adresse interne ; extensions de tous les pays pris en charge
const opened = [], to = u => new Response(null, { status: 301, headers: { location: u } });
const nom = body('Le Vieux Pressoir 42120');
const pages3 = { 'https://redir.fr/': () => to('https://www.redir.fr/'), 'https://www.redir.fr/': () => new Response(nom, { headers: { 'content-type': 'text/html' } }),
  'https://piege.fr/': () => to('http://169.254.169.254/latest'), 'https://piege2.fr/': () => to('https://interne.fr/'), 'https://piege3.fr/': () => to('https://bon.fr:8080/'), 'https://boucle.fr/': () => to('https://boucle.fr/'),
  'https://ancien.fr/': () => new Response(Buffer.from(body('<meta charset="iso-8859-1">Café Zoé, 42300 Roanne'), 'latin1'), { headers: { 'content-type': 'text/html' } }), 'https://pressoir.sn/': () => new Response(nom, { headers: { 'content-type': 'text/html' } }) };
globalThis.fetch = async u => { opened.push(u); if (!pages3[u]) throw new Error('ENOTFOUND'); return pages3[u](); };
assert.equal((await check({ ...b, domains: ['redir.fr'] })).hit, 'redir.fr');
assert.equal((await check({ ...b, domains: ['pressoir.sn'] })).hit, 'pressoir.sn');
assert.equal((await check({ name: 'Café Zoé', city: 'Roanne', domains: ['ancien.fr'] })).hit, 'ancien.fr');
assert.deepEqual((await check({ ...b, domains: ['piege.fr', 'piege2.fr', 'piege3.fr', 'boucle.fr', 'interne.fr', 'v6.fr'] })).live, []);
assert.ok(!opened.some(u => /169\.254|\/\/interne\.fr|\/\/v6\.fr|:8080/.test(u)), 'adresse interne ouverte');
console.log('sitecheck tests OK');

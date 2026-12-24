// Novazone — photos publiques d'un commerce (fonction Vercel api/photos.js).
// GET /api/photos?n=<nom>&c=<ville>&p=<code postal>&i=<Instagram>&f=<Facebook>&ll=<lat,lon> → {photos: ["https://…", …]}, les plus sûres d'abord.
// Variable d'environnement Vercel : FIRECRAWL_API_KEY. Par commerce : 10 à 15 crédits (recherches, compte Instagram, page Facebook), 20 de plus pour les avis Maps si moins de ENOUGH photos.
// Une photo n'est retenue que si sa page porte le nom ET la ville (ou, sur Maps, le nom à moins de NEAR mètres) : mieux vaut aucune photo que celle d'un autre commerce.
import { grab, norm, ARTICLES, STOP } from './_site.js';

const HOSTS = ['https://edoxxe27.github.io', 'https://novazone-pi.vercel.app'];
const MAX = 24, PAGES = 4, ENOUGH = 10, NEAR = 150, TIMEOUT = 11000; // étapes à la suite : 5 × 11 s au pire, sous maxDuration
const SOCIAL = /(^|\.)(instagram|facebook|tiktok|pinterest|x|twitter)\.com$/;
// Presse et banques d'images : photos de professionnels, protégées et surveillées
const PROTECTED = /(^|\.)(le-pays|leprogres|centrefrance|ouest-france|sudouest|ladepeche|lavoixdunord|leparisien|lefigaro|ledauphine|laprovence|nicematin|lamontagne|actu|gettyimages|shutterstock|alamy|istockphoto|dreamstime|adobe)\.(fr|com)$/;
// lookaside : adresses réservées aux moteurs de recherche, elles ne renvoient pas d'image à un visiteur
const JUNK = /^https:\/\/lookaside\.|placeholder|profile_pic|avatar|favicon|sprite|\/map[./_-]|marker|staticmap|pictheme|\.svg(\?|$)|\.gif(\?|$)/i;

const host = u => { try { return new URL(u).hostname; } catch (e) { return ''; } };
const okImg = u => typeof u === 'string' && u.length < 1000 && /^https:\/\/[^\s"'<>]+$/.test(u) && !JUNK.test(u) && !PROTECTED.test(host(u));

// Ce texte (titre + adresse de page) désigne-t-il CE commerce, dans CETTE ville ?
export function about(text, b) {
  let t = String(text || ''); try { t = decodeURIComponent(t); } catch (e) { /* adresse mal encodée */ }
  t = ' ' + norm(t) + ' ';
  const glued = t.replace(/ /g, ''), city = norm(b.city), all = norm(b.name).split(' ');
  if (!all.some(w => w.length >= 3 && !STOP.has(w)) || !city) return false; // nom trop banal pour conclure
  const place = t.includes(' ' + city + ' ') || (city.length >= 5 && glued.includes(city.replace(/ /g, ''))) || (/^\d{5}$/.test(b.postcode) && t.includes(' ' + b.postcode + ' '));
  return named(t, b) && place;
}
function named(text, b) {
  const t = ' ' + norm(text) + ' ', all = norm(b.name).split(' '), words = all.filter(w => !ARTICLES.has(w)), full = all.join('');
  return (words.length > 0 && words.every(w => t.includes(' ' + w + ' '))) || (full.length >= 8 && t.replace(/ /g, '').includes(full));
}

// Photos déclarées par une page (données schema.org), seulement celles de la fiche qui porte ce nom et cette ville
export function declared(html, b) {
  const out = [];
  const visit = o => {
    if (Array.isArray(o)) return o.forEach(visit);
    if (!o || typeof o !== 'object') return;
    if (o.image && o.address && about([o.name, JSON.stringify(o.address)].join(' '), b)) [].concat(o.image).forEach(i => out.push(typeof i === 'string' ? i : i && (i.contentUrl || i.url)));
    Object.values(o).forEach(visit);
  };
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { try { visit(JSON.parse(m[1])); } catch (e) { /* bloc illisible */ } }
  return out.filter(okImg);
}

async function post(path, body, key) {
  const r = await fetch('https://api.firecrawl.dev/v2/' + path, { method: 'POST', signal: AbortSignal.timeout(TIMEOUT), headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(path + ' ' + r.status);
  return r.json();
}
const search = async (query, sources, key) => (await post('search', { query, limit: 20, sources: sources.map(type => ({ type })), lane: 'instant', location: 'France', domainTools: false }, key)).data || {};

// Outil de données Firecrawl : une source en panne n'empêche pas les autres
async function tool(provider, capability, options, key) {
  try {
    const j = await post('scrape', { alexandria: { provider, capability, options } }, key), r = j.data && j.data.alexandria && j.data.alexandria[0];
    if (!r || r.error || !r.data) throw new Error((r && r.error && (r.error.code || r.error)) || 'réponse vide');
    return r.data;
  } catch (e) { console.error('photos', provider, capability, e.message); return {}; }
}

// Compte Instagram / page Facebook : « @nom », « instagram.com/nom/ »… → « nom » ; une publication ou une page de recherche n'est pas un compte
export function account(v, site) {
  const m = new RegExp('^(?:https?://)?(?:[a-z-]+\\.)?' + site + '\\.com/([^/?#]+)/?(?:[?#].*)?$', 'i').exec(String(v || '').trim()), h = m ? m[1] : String(v || '').trim().replace(/^@/, '');
  return /^[\w.-]{2,60}$/.test(h) && !/^(p|reel|reels|popular|explore|stories|tv|share|people|pages|groups|events|photo|photo\.php|profile\.php|watch|login|public|media)$/i.test(h) ? h : '';
}

// Photos seulement : les vidéos n'ont qu'une vignette
const insta = async (h, key) => ((await tool('scrapecreators', 'instagram/user-posts', { handle: h }, key)).items || [])
  .flatMap(p => p.carousel_media && p.carousel_media.length ? p.carousel_media : [p]).filter(m => m.media_type === 1)
  .map(m => ((m.image_versions2 || {}).candidates || [{}])[0].url).filter(okImg);

async function facebook(h, key) {
  const out = []; let cursor;
  for (let n = 0; n < 2; n++) { // 3 publications par appel
    const r = await tool('scrapecreators', 'facebook/profile-posts', { url: 'https://www.facebook.com/' + h + '/', ...(cursor && { cursor }) }, key);
    for (const p of r.posts || []) if (!(p.videoDetails && Object.keys(p.videoDetails).length)) out.push(...(p.images && p.images.length ? p.images : [p.image]));
    if (!(cursor = r.cursor)) break;
  }
  return out.filter(okImg);
}

const metres = (a, b) => Math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 111320 * Math.cos(a[0] * Math.PI / 180));
async function reviews(b, key) {
  const r = await tool('firecrawl-maps', 'businesses/search', { query: b.name + ' ' + b.city, country: 'fr', language: 'fr', limit: 5, include_opening_hours: false, ...(b.ll && { latitude: b.ll[0], longitude: b.ll[1] }) }, key);
  const place = (r.results || []).find(p => b.ll && p.latitude != null ? named(p.name, b) && metres(b.ll, [p.latitude, p.longitude]) < NEAR : about(p.name + ' ' + p.address, b));
  if (!place) return [];
  const v = await tool('firecrawl-maps', 'businesses/reviews', { feature_id: place.feature_id, count: 60, sort: 'highest' }, key);
  return (v.reviews || []).filter(x => x.rating >= 4).flatMap(x => x.images || []).filter(okImg);
}

// La même photo revient en plusieurs tailles : son nom de fichier suffit à la reconnaître
const same = u => { const f = new URL(u).pathname.split('/').pop().replace(/-\d+x\d+(?=\.)/, '').replace(/\.\w+$/, ''); return f.length >= 12 ? f : u; };

export async function find(b, key) {
  const name = b.name.replace(/"/g, '');
  const tries = await Promise.allSettled([search(`"${name}" ${b.city}`, ['images'], key), search(`${name} ${b.city} instagram facebook`, ['images', 'web'], key)]);
  if (tries.every(t => t.status === 'rejected')) throw tries[0].reason;
  const ours = i => i && !PROTECTED.test(host(i.url)) && about(i.title + ' ' + i.url, b);
  const hits = tries.flatMap(t => (t.value || {}).images || []).filter(ours), links = [...hits, ...tries.flatMap(t => (t.value || {}).web || []).filter(ours)].map(i => i.url);
  const social = site => links.filter(u => host(u).endsWith(site + '.com')).map(u => account(u, site)).find(Boolean);
  const ig = account(b.ig, 'instagram') || social('instagram'), fb = account(b.fb, 'facebook') || social('facebook');
  const pages = [...new Set(links)].filter(u => host(u) && !SOCIAL.test(host(u))).slice(0, PAGES);
  const [decl, posts, feed] = await Promise.all([
    Promise.all(pages.map(async u => { const p = await grab(u); return p ? declared(p.html, b) : []; })), ig ? insta(ig, key) : [], fb ? facebook(fb, key) : []]);
  const big = hits.filter(i => okImg(i.imageUrl) && Math.min(i.imageWidth || 0, i.imageHeight || 0) >= 300).map(i => i.imageUrl);
  const uniq = l => { const seen = new Set(); return l.filter(u => !seen.has(same(u)) && seen.add(same(u))); };
  const all = uniq([...decl.flat(), ...big, ...posts, ...feed]);
  return (all.length < ENOUGH ? uniq([...all, ...await reviews(b, key)]) : all).slice(0, MAX);
}

// Les liens Instagram et Facebook expirent après quelques jours (oe = date en hexadécimal) : la réponse est refaite un jour avant
export function keepFor(photos, now = Date.now() / 1000) {
  const end = Math.min(...photos.map(u => /\.(cdninstagram\.com|fbcdn\.net)$/.test(host(u)) ? parseInt(new URL(u).searchParams.get('oe'), 16) || 0 : Infinity));
  return Math.round(Math.max(0, Math.min(photos.length ? 604800 : 86400, end - now - 86400)));
}

export async function handle(req) {
  const out = (o, status, cache) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': cache || 'no-store' } });
  // shortcut: ce contrôle n'arrête que les autres sites ; ajouter une vraie limite par visiteur si des crédits partent sans raison
  if (req.headers.get('sec-fetch-site') !== 'same-origin' && !HOSTS.includes(req.headers.get('origin') || '')) return out({ error: 'origin' }, 403);
  const q = new URL(req.url, 'https://x').searchParams, get = (k, n) => (q.get(k) || '').trim().slice(0, n);
  const ll = get('ll', 40).split(',').map(Number);
  const b = { name: get('n', 100), city: get('c', 60), postcode: get('p', 5), ig: get('i', 200), fb: get('f', 200), ll: ll.length === 2 && ll.every(Number.isFinite) ? ll : null };
  if (!b.name || !b.city) return out({ error: 'name' }, 400);
  if (!process.env.FIRECRAWL_API_KEY) return out({ error: 'config' }, 503);
  try {
    const photos = await find(b, process.env.FIRECRAWL_API_KEY), s = keepFor(photos);
    return out({ photos }, 200, `public, max-age=${Math.min(s, 3600)}, s-maxage=${s}, stale-while-revalidate=43200`);
  }
  catch (e) { console.error('photos', e.message); return out({ error: 'search' }, 502); }
}

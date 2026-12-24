// Novazone — photos publiques d'un commerce (fonction Vercel api/photos.js).
// GET /api/photos?n=<nom>&c=<ville>&p=<code postal>&i=<Instagram>&f=<Facebook> → {photos: ["https://…", …]}, les plus sûres d'abord.
// Gratuit : la recherche Firecrawl marche sans clé (nombre limité par jour). FIRECRAWL_API_KEY, facultative, ajoute les publications Instagram et Facebook ; l'offre gratuite sans carte (1 000 crédits par mois) suffit, moins de 10 crédits par commerce.
// Une photo n'est retenue que si sa page porte le nom ET la ville : mieux vaut aucune photo que celle d'un autre commerce.
import { grab, norm, ARTICLES, STOP } from './_site.js';

const HOSTS = ['https://edoxxe27.github.io', 'https://novazone-pi.vercel.app'];
const MAX = 24, PAGES = 8, TIMEOUT = 15000;
const SOCIAL = /(^|\.)(instagram|facebook|tiktok|pinterest|x|twitter)\.com$/;
// Presse et banques d'images : photos de professionnels, protégées et surveillées
const PROTECTED = /(^|\.)(le-pays|leprogres|centrefrance|ouest-france|sudouest|ladepeche|lavoixdunord|leparisien|lefigaro|ledauphine|laprovence|nicematin|lamontagne|actu|gettyimages|shutterstock|alamy|istockphoto|dreamstime|adobe)\.(fr|com)$/;
// lookaside : adresses réservées aux moteurs de recherche, elles ne renvoient pas d'image à un visiteur
const JUNK = /^https:\/\/(lookaside|pano)\.|placeholder|\/icons?[/_-]|t_d_search|hero-home|no-?(image|photo)|default[-_.]|generi(c|que)|profile_pic|avatar|favicon|sprite|\/map[./_-]|marker|staticmap|pictheme|\.svg(\?|$)|\.gif(\?|$)/i;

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

// Photos déclarées par une page (données schema.org), seulement celles de la fiche qui porte ce nom et cette ville ; null si la page n'a pas une telle fiche
export function declared(html, b) {
  const out = []; let card = false;
  const visit = o => {
    if (Array.isArray(o)) return o.forEach(visit);
    if (!o || typeof o !== 'object') return;
    if (o.image && o.address && about([o.name, JSON.stringify(o.address)].join(' '), b)) card = true, [].concat(o.image).forEach(i => out.push(typeof i === 'string' ? i : i && (i.contentUrl || i.url)));
    Object.values(o).forEach(visit);
  };
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { try { visit(JSON.parse(m[1])); } catch (e) { /* bloc illisible */ } }
  return card ? out.filter(okImg) : null;
}
// Dossier d'une image, sans les réglages de taille : « …/upload/t_x,f_auto/a.jpg » → « …/upload »
const folder = u => new URL(u).origin + new URL(u).pathname.split('/').slice(0, -1).filter(p => !p.includes(',')).join('/');

async function post(path, body, key) {
  const r = await fetch('https://api.firecrawl.dev/v2/' + path, { method: 'POST', signal: AbortSignal.timeout(TIMEOUT), headers: { ...(key && { authorization: 'Bearer ' + key }), 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(path + ' ' + r.status);
  return r.json();
}
const search = async (query, sources, key) => (await post('search', { query, limit: 10, sources: sources.map(type => ({ type })), lane: 'instant', location: 'France', domainTools: false, ...(!key && { excludeDomains: ['instagram.com', 'facebook.com', 'tiktok.com', 'pinterest.com'] }) }, key)).data || {};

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

const facebook = async (h, key) => ((await tool('scrapecreators', 'facebook/profile-posts', { url: 'https://www.facebook.com/' + h + '/' }, key)).posts || [])
  .filter(p => !(p.videoDetails && Object.keys(p.videoDetails).length)).flatMap(p => p.images && p.images.length ? p.images : [p.image]).filter(okImg);

// La même photo revient en plusieurs tailles : son nom de fichier suffit à la reconnaître
const same = u => { const f = new URL(u).pathname.split('/').pop().replace(/-\d+x\d+(?=\.)/, '').replace(/\.\w+$/, ''); return f.length >= 12 ? f : u; };

export async function find(b, key) {
  const name = b.name.replace(/"/g, '');
  // Avec clé : on cherche ses comptes. Sans clé, les images trouvées sur les réseaux sont illisibles : seulement les autres sites
  const r = await search(`"${name}" ${b.city}${key ? ' instagram facebook' : ''}`, ['images', 'web'], key);
  const ours = i => i && !PROTECTED.test(host(i.url)) && about(i.title + ' ' + i.url, b);
  const hits = (r.images || []).filter(ours), links = [...hits, ...(r.web || []).filter(ours)].map(i => i.url);
  const social = site => links.filter(u => host(u).endsWith(site + '.com')).map(u => account(u, site)).find(Boolean);
  const ig = account(b.ig, 'instagram') || social('instagram'), fb = account(b.fb, 'facebook') || social('facebook');
  const pages = [...new Set(links)].filter(u => host(u) && !SOCIAL.test(host(u))).slice(0, PAGES);
  const [decl, posts, feed] = await Promise.all([
    Promise.all(pages.map(async u => { const p = await grab(u); return p && declared(p.html, b); })), key && ig ? insta(ig, key) : [], key && fb ? facebook(fb, key) : []]);
  // Une fiche montre souvent aussi les commerces voisins : si elle déclare ses photos, une autre image n'est gardée que dans le même dossier
  const card = new Map(pages.map((u, i) => [u, decl[i]])), own = i => !card.get(i.url) || card.get(i.url).some(u => folder(u) === folder(i.imageUrl));
  const big = hits.filter(i => okImg(i.imageUrl) && own(i) && Math.min(i.imageWidth || 0, i.imageHeight || 0) >= 300).map(i => i.imageUrl);
  const seen = new Set();
  return [...decl.flat().filter(Boolean), ...big, ...posts, ...feed].filter(u => !seen.has(same(u)) && seen.add(same(u))).slice(0, MAX);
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
  const b = { name: get('n', 100), city: get('c', 60), postcode: get('p', 5), ig: get('i', 200), fb: get('f', 200) };
  if (!b.name || !b.city) return out({ error: 'name' }, 400);
  try {
    const photos = await find(b, process.env.FIRECRAWL_API_KEY), s = keepFor(photos);
    return out({ photos }, 200, `public, max-age=${Math.min(s, 3600)}, s-maxage=${s}, stale-while-revalidate=43200`);
  }
  catch (e) { console.error('photos', e.message); return out({ error: 'search' }, 502); }
}

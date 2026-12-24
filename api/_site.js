// Novazone — vérifie si un commerce a vraiment un site (fonction Vercel api/sitecheck.js).
// Le navigateur ne peut pas lire d'autres sites (CORS) : ce serveur ouvre chaque nom de domaine probable
// et ne compte un site que si la page parle de CE commerce (nom + ville/code postal, ou téléphone).
// POST /api/sitecheck {name, city, postcode, phone, domains: ["nom.fr", …]} → {hit, live}

import dns from 'node:dns/promises';
import { BlockList } from 'node:net';

const ORIGINS = ['https://edoxxe27.github.io', 'https://novazone-pi.vercel.app'];
const DOMAIN = /^(?=.{4,80}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(fr|com|be|ch|lu|ca|ma|tn|dz|sn|cm|re|net|eu)$/;
const MAX_DOMAINS = 40, TIMEOUT = 6000, MAX_BYTES = 300000;
// Pages de domaines à vendre / parqués / vides
const PARKED = /(domain|domaine)[^<]{0,40}(for sale|à vendre|a vendre|est disponible|is available)|buy this domain|sedoparking|parkingcrew|bodis\.com|dan\.com|afternic|hugedomains|this domain (is|has been) (registered|parked)|ce nom de domaine (a été|est) (réservé|enregistré)|site en construction|under construction|coming soon|default web page|welcome to nginx|it works!|index of \//i;
export const STOP = new Set(['le', 'la', 'les', 'l', 'd', 'de', 'du', 'des', 'et', 'chez', 'au', 'aux', 'a', 'en', 'sarl', 'sas', 'sasu', 'eurl', 'sa', 'snc', 'ets', 'the', 'and', 'o', 's',
  'boulangerie', 'patisserie', 'restaurant', 'cafe', 'bar', 'brasserie', 'pizzeria', 'coiffure', 'salon', 'institut', 'garage', 'boutique', 'maison', 'atelier', 'studio', 'cave', 'fleurs', 'immobilier', 'hotel']);

// Adresses internes : jamais ouvertes, même si un domaine public ou une redirection y mène
const PRIVATE = new BlockList();
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3]]) PRIVATE.addSubnet(a, n, 'ipv4');
// shortcut: le nom est résolu une 2e fois par fetch (DNS rebinding possible), à revoir si cette fonction accède un jour à un réseau privé
async function isPublic(url) {
  const u = new URL(url);
  if (!/^https?:$/.test(u.protocol) || u.port || !/\.[a-z][a-z0-9-]*$/i.test(u.hostname)) return false; // ni port, ni IP, ni nom interne
  const ips = await dns.lookup(u.hostname, { all: true });
  // IPv6 : seule la plage publique 2000::/3 est acceptée
  return ips.length > 0 && ips.every(i => i.family === 6 ? /^[23]/.test(i.address) && i.address.indexOf(':') === 4 : !PRIVATE.check(i.address));
}
// Beaucoup de vieux sites sont en ISO-8859-1 : lus en UTF-8, leurs accents disparaissent et le nom ne correspond plus
function decode(buf, type) {
  const cs = (/charset=["']?([\w-]+)/i.exec(type) || /<meta[^>]+charset=["']?([\w-]+)/i.exec(buf.toString('latin1', 0, 4096)) || [])[1];
  try { return new TextDecoder(cs || 'utf-8').decode(buf); } catch (e) { return new TextDecoder().decode(buf); }
}

export const norm = s => String(s || '').replace(/&([a-z])(?:acute|grave|circ|uml|cedil|tilde);/gi, '$1').replace(/&#(\d{1,5});/g, (m, n) => String.fromCharCode(n)).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&[a-z#0-9]+;/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();

export async function grab(url) {
  try {
    const signal = AbortSignal.timeout(TIMEOUT), late = new Promise((_, no) => signal.addEventListener('abort', () => no(signal.reason)));
    late.catch(() => {});
    let r;
    for (let hop = 0; ; hop++) { // redirections suivées à la main pour contrôler chaque adresse
      if (hop > 5 || !(await Promise.race([isPublic(url), late]))) return null;
      r = await fetch(url, { redirect: 'manual', signal, headers: { 'user-agent': 'Mozilla/5.0 (compatible; NovazoneSiteCheck/1.0)', accept: 'text/html' } });
      const to = r.status >= 300 && r.status < 400 && r.headers.get('location');
      if (!to) break;
      url = new URL(to, url).href;
    }
    if (!r.ok || !/html/i.test(r.headers.get('content-type') || '')) return null;
    const reader = r.body.getReader(); let got = 0; const parts = [];
    while (got < MAX_BYTES) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; }
    reader.cancel().catch(() => {});
    return { html: decode(Buffer.concat(parts), r.headers.get('content-type')), url };
  } catch (e) { return null; }
}

// La page parle-t-elle de ce commerce ?
export function matches(html, b) { return why(html, b) === 'ok'; }
export function why(html, b) {
  if (!html) return 'vide';
  if (PARKED.test(html.slice(0, 60000))) return 'parking';
  const text = ' ' + norm(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')) + ' ';
  if (text.length < 200) return 'vide'; // page vide ou affichée uniquement en JavaScript
  const digits = String(b.phone || '').replace(/\D/g, '').slice(-9);
  if (digits.length === 9 && text.replace(/ /g, '').includes(digits)) return 'ok';
  const words = norm(b.name).split(' ').filter(w => w.length >= 3 && !STOP.has(w));
  const nameHit = words.length && words.every(w => text.includes(' ' + w + ' ') || text.includes(' ' + w + 's '));
  const city = norm(b.city), pc = String(b.postcode || '').replace(/\D/g, '');
  const placeHit = (city && text.includes(' ' + city + ' ')) || (pc.length === 5 && text.includes(' ' + pc + ' '));
  return !nameHit ? 'autre-nom' : !placeHit ? 'autre-ville' : 'ok';
}

export const ARTICLES = new Set(['le', 'la', 'les', 'l', 'd', 'de', 'du', 'des', 'et', 'chez', 'au', 'aux', 'a', 'o', 's']);
// Le domaine reprend-il le nom complet (ex. madamepizza.fr pour « Madame Pizza ») ?
export function fullNameDomain(d, b) {
  const full = norm(b.name).split(' ').filter(w => w && !ARTICLES.has(w)).join('');
  const base = d.split('.')[0].replace(/-/g, ''), city = norm(b.city).replace(/ /g, '');
  return full.length >= 8 && (base === full || (city && base === full + city));
}
// Liens internes vers contact / mentions légales / accès (2 au plus)
export function subPages(html, url) {
  const out = [];
  for (const m of html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)) {
    if (!/(contact|mentions|legal|acces|infos|a-?propos|nous-trouver|localisation|horaires)/i.test(m[1])) continue;
    try { const u = new URL(m[1], url); if (u.hostname === new URL(url).hostname && /^https?:$/.test(u.protocol) && !out.includes(u.href)) out.push(u.href); } catch (e) {}
    if (out.length >= 2) break;
  }
  return out;
}

export async function check(b) {
  const domains = [...new Set((Array.isArray(b.domains) ? b.domains : []).map(d => String(d).toLowerCase()))].filter(d => DOMAIN.test(d)).slice(0, MAX_DOMAINS);
  const live = [], reasons = {};
  const results = await Promise.all(domains.map(async d => {
    const page = (await grab('https://' + d + '/')) || (await grab('https://www.' + d + '/')) || (await grab('http://' + d + '/'));
    if (!page) return null;
    live.push(d);
    let r = why(page.html, b);
    if (r === 'autre-ville') { // la ville est souvent seulement sur la page contact / mentions légales
      for (const u of subPages(page.html, page.url)) { const p = await grab(u); if (p && why(page.html + p.html, b) === 'ok') { r = 'ok'; break; } }
    }
    if (r === 'vide' && fullNameDomain(d, b)) r = 'js'; // site affiché en JavaScript, au nom exact du commerce
    reasons[d] = r;
    return r === 'ok' || r === 'js' ? d : null;
  }));
  return { hit: domains.find((d, i) => results[i]) || null, live, why: reasons, n: domains.length };
}

export async function handle(req) {
  const origin = req.headers.get('Origin') || '';
  const cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', Vary: 'Origin' };
  const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'content-type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return out({ error: 'method' }, 405);
  let b; try { b = await req.json(); } catch (e) { return out({ error: 'json' }, 400); }
  if (!b || typeof b.name !== 'string' || b.name.length > 200) return out({ error: 'name' }, 400);
  return out(await check(b));
}

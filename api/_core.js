// Novazone — vérification des abonnements (fonctions Vercel api/claim.js et api/status.js).
// Variables d'environnement Vercel : STRIPE_KEY (clé restreinte Stripe, lecture seule :
// Checkout Sessions, Products, Subscriptions). SIGNING_SECRET (chaîne aléatoire) est facultatif :
// sans lui, les clés d'accès sont signées avec STRIPE_KEY et changer cette clé Stripe les invalide.
// POST /api/claim  {session_id}  → après paiement : vérifie la session Stripe, renvoie la clé d'accès
// POST /api/status {key}       → à chaque visite : renvoie l'état réel de l'abonnement
// POST /api/google {credential} → connexion Google : retrouve l'abonnement payé avec la même adresse e-mail
//   (variable GOOGLE_CLIENT_ID, et la clé Stripe doit aussi pouvoir lire les Customers)

// POST /api/account {idToken} → même chose pour un compte e-mail + mot de passe (Firebase), si l'adresse est confirmée

const FIREBASE_KEY = 'AIzaSyDNATFzq9RjSdVb3wFgz_QmV4NPgrXnu-c'; // clé web publique du projet Firebase, la même que FB_KEY dans trades.js
const ORIGINS = ['https://edoxxe27.github.io', 'https://novazone-pi.vercel.app'];
const PRICES = { // prix Stripe → formule du site
  price_1UoTgC1slgh3nGtxccf26qFt: 'mois',
  price_1UoTi81slgh3nGtxx5jR36Qc: 'trimestre',
  price_1UoTjj1slgh3nGtxa6i8LPHB: 'annee',
};
const RANK = ['mois', 'trimestre', 'annee']; // en cas de deux abonnements actifs, la formule la plus complète gagne
const CLAIM_WINDOW = 48 * 3600; // le lien de retour de paiement ne sert que 48 h
const LIVE = ['active', 'trialing', 'past_due'];

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const hmacKey = secret => crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

async function makeKey(cus, secret) {
  return cus + '.' + b64u(await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(cus)));
}
async function readKey(key, secret) {
  const m = /^(cus_[A-Za-z0-9]{6,40})\.([A-Za-z0-9_-]{20,64})$/.exec(String(key || ''));
  if (!m) return null;
  let sig; try { sig = unb64u(m[2]); } catch (e) { return null; }
  return (await crypto.subtle.verify('HMAC', await hmacKey(secret), sig, enc.encode(m[1]))) ? m[1] : null;
}

async function stripe(env, path) {
  const r = await fetch('https://api.stripe.com/v1/' + path, { headers: { Authorization: 'Bearer ' + env.STRIPE_KEY } });
  const d = await r.json();
  if (!r.ok) throw Object.assign(new Error((d.error && d.error.message) || 'stripe'), { status: r.status });
  return d;
}

async function subStatus(env, cus) {
  const list = await stripe(env, 'subscriptions?status=all&limit=20&customer=' + encodeURIComponent(cus));
  let best = null;
  for (const s of list.data || []) {
    if (!LIVE.includes(s.status)) continue;
    const item = (s.items && s.items.data || []).find(i => i.price && PRICES[i.price.id]);
    if (!item) continue;
    const end = s.current_period_end || item.current_period_end || 0; // champ déplacé sur l'item dans les API récentes
    const plan = PRICES[item.price.id], up = best ? RANK.indexOf(plan) - RANK.indexOf(best.plan) : 1;
    if (up > 0 || (up === 0 && end > best.end)) best = { plan, end, cancel: !!s.cancel_at_period_end };
  }
  return best ? { active: true, plan: best.plan, until: best.end * 1000, cancel: best.cancel } : { active: false };
}

// L'abonnement payé avec cette adresse, qui doit déjà être vérifiée par l'appelant
async function byEmail(env, email, secret) {
  // shortcut: Stripe compare les e-mails à la lettre près ; un client qui a payé avec des majuscules n'est pas retrouvé
  const list = await stripe(env, 'customers?limit=20&email=' + encodeURIComponent(email));
  let best = null;
  for (const c of list.data || []) {
    const st = await subStatus(env, c.id);
    const up = !st.active ? -1 : best ? RANK.indexOf(st.plan) - RANK.indexOf(best.st.plan) : 1;
    if (up > 0 || (up === 0 && st.until > best.st.until)) best = { cus: c.id, st };
  }
  return best ? { key: await makeKey(best.cus, secret), email, ...best.st } : { active: false, email };
}

export async function handle(req, env, route) {
  const origin = req.headers.get('Origin') || '';
  const cors = {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Vary': 'Origin',
  };
  const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'content-type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return out({ error: 'method' }, 405);
  if (!env.STRIPE_KEY) return out({ error: 'config' }, 500);
  const secret = env.SIGNING_SECRET || env.STRIPE_KEY;
  let body; try { body = await req.json(); } catch (e) { return out({ error: 'json' }, 400); }
  try {
    if (route === 'claim') {
      const id = String(body.session_id || '');
      if (!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(id)) return out({ error: 'session' }, 400);
      const s = await stripe(env, 'checkout/sessions/' + id);
      if (s.status !== 'complete' || s.mode !== 'subscription' || !s.customer) return out({ error: 'unpaid' }, 402);
      if (Date.now() / 1000 - s.created > CLAIM_WINDOW) return out({ error: 'expired' }, 410);
      const cus = typeof s.customer === 'string' ? s.customer : s.customer.id;
      return out({ key: await makeKey(cus, secret), ...(await subStatus(env, cus)) });
    }
    if (route === 'status') {
      const cus = await readKey(body.key, secret);
      if (!cus) return out({ error: 'key' }, 401);
      return out(await subStatus(env, cus));
    }
    if (route === 'google') {
      if (!env.GOOGLE_CLIENT_ID) return out({ error: 'config' }, 500);
      const t = String(body.credential || '');
      if (t.length > 4096 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(t)) return out({ error: 'token' }, 400);
      // Google vérifie lui-même la signature du jeton ; on contrôle ensuite à qui il est destiné
      const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(t));
      const g = await r.json().catch(() => ({}));
      const ok = r.ok && g.aud === env.GOOGLE_CLIENT_ID && ['accounts.google.com', 'https://accounts.google.com'].includes(g.iss)
        && String(g.email_verified) === 'true' && +g.exp * 1000 > Date.now() && typeof g.email === 'string';
      if (!ok) return out({ error: 'token' }, 401);
      return out(await byEmail(env, g.email.toLowerCase(), secret));
    }
    if (route === 'account') {
      const key = env.FIREBASE_KEY || FIREBASE_KEY, t = String(body.idToken || '');
      if (!key) return out({ error: 'config' }, 500);
      if (t.length > 4096 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(t)) return out({ error: 'token' }, 400);
      const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + key, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: t }) });
      const u = ((await r.json().catch(() => ({}))).users || [])[0];
      if (!r.ok || !u || typeof u.email !== 'string') return out({ error: 'token' }, 401);
      const email = u.email.toLowerCase();
      // sans confirmation, n'importe qui pourrait s'inscrire avec l'adresse d'un abonné et prendre son accès
      if (u.emailVerified !== true) return out({ active: false, email, unverified: true });
      return out(await byEmail(env, email, secret));
    }
    return out({ error: 'route' }, 404);
  } catch (e) {
    return out({ error: e.status === 404 ? 'notfound' : 'stripe' }, e.status === 404 ? 404 : 502);
  }
}


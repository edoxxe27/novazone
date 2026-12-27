/* Novazone — métiers, correspondance OSM, encodage des maquettes.
   Partagé par index.html et demo.html. */
(function (g) {
  'use strict';

  // Une seule adresse pour le site : le navigateur range l'abonnement et les données par adresse,
  // donc payer sur github.io puis revenir sur vercel.app faisait « perdre » l'abonnement.
  if (g.location && g.location.hostname === 'edoxxe27.github.io') {
    const u = new URL(g.location.href);
    try { // emporte une formule déjà activée sur l'ancienne adresse
      const p = JSON.parse(localStorage.getItem('vr_pro') || 'null');
      if (p && p.until > Date.now() && p.plan) u.searchParams.set('nzpro', p.plan + '.' + p.until);
    } catch (e) {}
    g.location.replace('https://novazone-pi.vercel.app' + (u.pathname.replace(/^\/novazone/, '') || '/') + u.search + u.hash);
  } else if (g.location && /[?&]nzpro=/.test(g.location.search)) {
    const u = new URL(g.location.href), m = /^(mois|trimestre|annee)\.(\d{13})$/.exec(u.searchParams.get('nzpro') || '');
    u.searchParams.delete('nzpro'); history.replaceState(null, '', u.pathname + u.search + u.hash);
    // shortcut: comme ?paye=, ne sert qu'en mode sans serveur ; avec VR.API, la clé d'accès fait foi
    try { if (m && +m[2] > Date.now() && !localStorage.getItem('vr_pro')) localStorage.setItem('vr_pro', JSON.stringify({ plan: m[1], until: Math.min(+m[2], Date.now() + 400 * 864e5) })); } catch (e) {}
  }

  // colors: [principale, accent, fond clair]
  const TRADES = {
    boulangerie: {
      label: 'Boulangerie', icon: '🥖', colors: ['#8a3f14', '#e9a93a', '#fff7ec'],
      slogan: 'Du pain chaud, pétri ici, chaque matin.',
      intro: "Chez {n}, on pétrit, on façonne et on enfourne sur place. Baguettes croustillantes, viennoiseries au beurre et gâteaux du week-end : tout est fait maison pour les gourmands de {c}.",
      services: [
        { t: 'Pains de tradition', d: 'Levain naturel, farines choisies et longue fermentation pour un goût qui change tout.' },
        { t: 'Viennoiseries', d: 'Croissants et pains au chocolat feuilletés le matin même, encore tièdes à l’ouverture.' },
        { t: 'Gâteaux sur commande', d: 'Anniversaires, fêtes, mariages : dites-nous ce qui vous ferait plaisir.' }
      ],
      cta: 'Commander un gâteau', section: 'Nos spécialités'
    },
    restaurant: {
      label: 'Restaurant', icon: '🍽️', colors: ['#7a1f2b', '#d9a05b', '#fbf5ef'],
      slogan: 'Une cuisine de saison, une table où l’on revient.',
      intro: "{n} vous accueille midi et soir pour une cuisine sincère, préparée avec des produits frais du marché. Une adresse chaleureuse au cœur de {c}, pour un déjeuner rapide comme pour un dîner qui prend son temps.",
      services: [
        { t: 'Menu du midi', d: 'Entrée, plat, dessert : une formule qui change chaque semaine selon les arrivages.' },
        { t: 'Carte du soir', d: 'Des plats travaillés, des accords simples, et toujours une option végétarienne.' },
        { t: 'Groupes & événements', d: 'Repas de famille, d’équipe ou d’anniversaire : on privatise et on s’adapte.' }
      ],
      cta: 'Réserver une table', section: 'À la carte'
    },
    cafe: {
      label: 'Café & bar', icon: '☕', colors: ['#2f4a3a', '#e0b252', '#f6f3ea'],
      slogan: 'Le comptoir du quartier, du premier café au dernier verre.',
      intro: "{n}, c’est le point de rendez-vous de {c} : un café serré le matin, un déjeuner sur le pouce, un verre entre amis le soir. Ici, on se sent un peu comme à la maison.",
      services: [
        { t: 'Cafés & boissons chaudes', d: 'Espresso, crème, chocolat maison : de quoi bien commencer la journée.' },
        { t: 'Petite restauration', d: 'Tartines, salades et douceurs pour une pause rapide et gourmande.' },
        { t: 'Apéros & soirées', d: 'Une sélection de boissons et de planches à partager en terrasse.' }
      ],
      cta: 'Nous rendre visite', section: 'À notre comptoir'
    },
    fastfood: {
      label: 'Restauration rapide', icon: '🍔', colors: ['#c0341d', '#ffc531', '#fff8ea'],
      slogan: 'Généreux, rapide, et préparé devant vous.',
      intro: "Faim pressante ? {n} prépare vos burgers, sandwichs et assiettes minute, avec des portions qui tiennent au corps. Sur place, à emporter ou à récupérer en vitesse à {c}.",
      services: [
        { t: 'Sur place', d: 'Une salle simple et accueillante pour manger chaud en quelques minutes.' },
        { t: 'À emporter', d: 'Appelez avant de venir : votre commande est prête à votre arrivée.' },
        { t: 'Menus étudiants', d: 'Des formules malines pour bien manger sans vider son porte-monnaie.' }
      ],
      cta: 'Commander par téléphone', section: 'Au menu'
    },
    coiffeur: {
      label: 'Salon de coiffure', icon: '✂️', colors: ['#2b2d42', '#e07a5f', '#f7f4f1'],
      slogan: 'La coupe qui vous ressemble, sans prise de tête.',
      intro: "Chez {n}, chaque rendez-vous commence par une vraie écoute. Coupe, couleur ou simple rafraîchissement : on prend le temps de trouver ce qui vous va, au cœur de {c}.",
      services: [
        { t: 'Coupe & brushing', d: 'Femmes, hommes, enfants : une coupe pensée pour votre visage et votre quotidien.' },
        { t: 'Couleur & balayage', d: 'Des teintes lumineuses et des produits qui respectent vos cheveux.' },
        { t: 'Soins', d: 'Masques, rituels et conseils pour garder une chevelure en pleine forme.' }
      ],
      cta: 'Prendre rendez-vous', section: 'Nos prestations'
    },
    beaute: {
      label: 'Institut de beauté', icon: '💅', colors: ['#8c4a6b', '#e8b4b8', '#fdf6f6'],
      slogan: 'Une parenthèse de douceur, rien que pour vous.',
      intro: "{n} vous accueille dans un cadre apaisant pour prendre soin de vous, de la tête aux pieds. Soins du visage, ongles, épilation : une équipe attentive, à deux pas de chez vous à {c}.",
      services: [
        { t: 'Soins du visage', d: 'Nettoyage, hydratation, éclat : des soins adaptés à votre type de peau.' },
        { t: 'Mains & ongles', d: 'Manucure, pose de vernis semi-permanent et beauté des pieds.' },
        { t: 'Épilation', d: 'Des techniques douces et rapides, pour un résultat net et durable.' }
      ],
      cta: 'Réserver un soin', section: 'Nos soins'
    },
    tatoueur: {
      label: 'Salon de tatouage', icon: '🖋️', colors: ['#161616', '#c8a04a', '#f2efe9'],
      slogan: 'Votre histoire, à l’encre, pour toujours.',
      intro: "{n} est un salon de tatouage où chaque pièce est dessinée pour vous. Hygiène irréprochable, conseils honnêtes et un vrai travail de dessin, à {c}.",
      services: [
        { t: 'Projets sur mesure', d: 'On part de votre idée et on la dessine ensemble jusqu’au résultat parfait.' },
        { t: 'Flashs disponibles', d: 'Des motifs originaux prêts à tatouer, pour se lancer sans attendre.' },
        { t: 'Retouches & recouvrements', d: 'Un ancien tatouage à raviver ou à transformer ? Parlons-en.' }
      ],
      cta: 'Demander un devis', section: 'Le salon'
    },
    boucherie: {
      label: 'Boucherie', icon: '🥩', colors: ['#7d1d1d', '#d9a441', '#fbf6f0'],
      slogan: 'De belles viandes, coupées devant vous.',
      intro: "Chez {n}, on sélectionne nos bêtes auprès d’éleveurs de confiance et on travaille la viande à l’ancienne. Conseils de cuisson, découpes sur mesure et préparations maison pour les tables de {c}.",
      services: [
        { t: 'Viandes de qualité', d: 'Bœuf, veau, agneau, volaille : des origines claires et une maturation maîtrisée.' },
        { t: 'Préparations maison', d: 'Saucisses, brochettes, farces et plats mijotés préparés dans notre atelier.' },
        { t: 'Commandes & barbecues', d: 'Pour vos fêtes et grillades, commandez à l’avance, on prépare tout.' }
      ],
      cta: 'Passer commande', section: 'À l’étal'
    },
    epicerie: {
      label: 'Épicerie', icon: '🧺', colors: ['#3d5a2a', '#e3a33b', '#f8f6ec'],
      slogan: 'Tout ce qu’il faut, juste à côté de chez vous.',
      intro: "{n}, c’est l’épicerie de proximité qui dépanne et qui régale. Produits du quotidien, fruits et légumes frais, petites trouvailles gourmandes : on vous attend à {c}.",
      services: [
        { t: 'Produits frais', d: 'Fruits, légumes et produits laitiers renouvelés très régulièrement.' },
        { t: 'Épicerie fine', d: 'Des produits choisis avec soin pour se faire plaisir ou faire plaisir.' },
        { t: 'Dépannage', d: 'Des horaires larges pour ne jamais manquer de l’essentiel.' }
      ],
      cta: 'Nous appeler', section: 'Dans nos rayons'
    },
    fleuriste: {
      label: 'Fleuriste', icon: '💐', colors: ['#5b2a6e', '#7fb069', '#fbf7fb'],
      slogan: 'Des fleurs fraîches pour dire ce que les mots ne disent pas.',
      intro: "{n} compose des bouquets de saison avec des fleurs choisies chaque semaine. Pour une attention, une fête ou un hommage, nous trouvons les bonnes fleurs pour les habitants de {c}.",
      services: [
        { t: 'Bouquets du jour', d: 'Des compositions fraîches, prêtes à offrir ou faites minute devant vous.' },
        { t: 'Mariages & événements', d: 'Décoration florale, bouquets de mariée et centres de table sur mesure.' },
        { t: 'Plantes & deuil', d: 'Plantes d’intérieur, compositions et gerbes livrées avec délicatesse.' }
      ],
      cta: 'Commander un bouquet', section: 'Nos créations'
    },
    garage: {
      label: 'Garage', icon: '🔧', colors: ['#1d3557', '#f4a261', '#f3f5f8'],
      slogan: 'Votre voiture entre de bonnes mains.',
      intro: "{n} entretient et répare les véhicules de toutes marques avec un devis clair avant chaque intervention. Un garage de confiance à {c}, où l’on vous explique ce qu’on fait.",
      services: [
        { t: 'Entretien & vidange', d: 'Révisions selon le carnet constructeur, sans perdre la garantie.' },
        { t: 'Freins & pneus', d: 'Contrôle, remplacement et équilibrage pour rouler en sécurité.' },
        { t: 'Diagnostic', d: 'Un voyant allumé ? On identifie la panne et on vous dit tout avant d’agir.' }
      ],
      cta: 'Prendre rendez-vous', section: 'Nos services'
    },
    vetements: {
      label: 'Boutique de vêtements', icon: '👗', colors: ['#264653', '#e9c46a', '#f8f5ef'],
      slogan: 'Des pièces choisies, un style bien à vous.',
      intro: "{n} sélectionne des vêtements et accessoires qu’on ne croise pas partout. Des conseils sincères, des marques à découvrir et des nouveautés régulières, à {c}.",
      services: [
        { t: 'Nouvelle collection', d: 'Des arrivages réguliers pour renouveler sa garde-robe sans se ruiner.' },
        { t: 'Conseil personnalisé', d: 'On vous aide à trouver la coupe, la taille et le style qui vous vont.' },
        { t: 'Cartes cadeaux', d: 'L’idée parfaite quand on hésite : le choix laissé à ceux qu’on aime.' }
      ],
      cta: 'Découvrir la boutique', section: 'En boutique'
    },
    artisan: {
      label: 'Artisan', icon: '🛠️', colors: ['#5a3e2b', '#d4a373', '#f7f2ea'],
      slogan: 'Le savoir-faire local, du devis à la finition.',
      intro: "{n} met son savoir-faire au service des particuliers et des professionnels de {c}. Travail soigné, délais tenus et devis gratuit : on fait les choses bien, une bonne fois pour toutes.",
      services: [
        { t: 'Devis gratuit', d: 'On se déplace, on écoute votre besoin et on chiffre clairement.' },
        { t: 'Réalisation soignée', d: 'Des matériaux de qualité et un chantier propre du début à la fin.' },
        { t: 'Dépannage', d: 'Une urgence ? Appelez-nous, on fait le maximum pour intervenir vite.' }
      ],
      cta: 'Demander un devis', section: 'Notre savoir-faire'
    },
    fitness: {
      label: 'Salle de sport', icon: '🏋️', colors: ['#111827', '#22c55e', '#f3f6f4'],
      slogan: 'Bougez plus, sentez-vous mieux, à votre rythme.',
      intro: "{n} est une salle à taille humaine où chacun progresse à son rythme. Coachs présents, ambiance motivante et équipements entretenus, au cœur de {c}.",
      services: [
        { t: 'Musculation & cardio', d: 'Un espace complet pour se renforcer et se dépenser en toute sécurité.' },
        { t: 'Cours collectifs', d: 'Des séances encadrées pour se motiver ensemble, tous niveaux.' },
        { t: 'Coaching personnalisé', d: 'Un programme sur mesure et un suivi pour atteindre vos objectifs.' }
      ],
      cta: 'Réserver une séance d’essai', section: 'Nos activités'
    },
    hotel: {
      label: 'Hôtel & chambres d’hôtes', icon: '🛏️', colors: ['#1f3b4d', '#c9a227', '#f6f4ef'],
      slogan: 'Un séjour au calme, comme chez des amis.',
      intro: "{n} vous accueille pour une nuit ou pour un séjour à {c}. Des chambres confortables, un accueil attentif et de bons conseils pour profiter de la région.",
      services: [
        { t: 'Chambres confortables', d: 'Literie de qualité, calme et propreté pour bien dormir.' },
        { t: 'Petit-déjeuner', d: 'Produits locaux et fait-maison pour commencer la journée du bon pied.' },
        { t: 'Conseils locaux', d: 'Restaurants, balades, visites : on partage nos meilleures adresses.' }
      ],
      cta: 'Réserver un séjour', section: 'Votre séjour'
    },
    avocat: {
      label: 'Cabinet d’avocat', icon: '⚖️', colors: ['#1b2a41', '#b08d57', '#f5f4f0'],
      slogan: 'Vous défendre avec rigueur et vous expliquer avec clarté.',
      intro: "{n} conseille et accompagne les particuliers et les entreprises de {c}. Écoute, transparence sur les honoraires et suivi régulier de votre dossier.",
      services: [
        { t: 'Conseil', d: 'Comprendre vos droits et vos options avant de prendre une décision.' },
        { t: 'Contentieux', d: 'Une représentation solide devant les juridictions compétentes.' },
        { t: 'Rédaction d’actes', d: 'Contrats, statuts, accords : des documents clairs et sécurisés.' }
      ],
      cta: 'Prendre rendez-vous', section: 'Domaines d’intervention'
    },
    comptable: {
      label: 'Cabinet comptable', icon: '📊', colors: ['#0f4c5c', '#e36414', '#f4f7f7'],
      slogan: 'Vos chiffres en ordre, votre esprit tranquille.',
      intro: "{n} accompagne les indépendants, commerçants et petites entreprises de {c} dans leur gestion au quotidien. Des réponses rapides, des outils simples et un interlocuteur qui vous connaît.",
      services: [
        { t: 'Tenue & bilan', d: 'Comptabilité, bilan annuel et déclarations, sans stress ni retard.' },
        { t: 'Création d’entreprise', d: 'Choix du statut, démarches et prévisionnel pour bien démarrer.' },
        { t: 'Paie & social', d: 'Bulletins de salaire et déclarations sociales pris en charge.' }
      ],
      cta: 'Demander un rendez-vous', section: 'Nos missions'
    },
    immobilier: {
      label: 'Agence immobilière', icon: '🏡', colors: ['#283618', '#dda15e', '#f7f5ee'],
      slogan: 'Votre projet immobilier, entre des mains locales.',
      intro: "{n} connaît chaque rue de {c}. Vente, achat ou location : nous vous accompagnons avec une estimation honnête et un suivi de chaque instant.",
      services: [
        { t: 'Estimation gratuite', d: 'Une estimation réaliste de votre bien, appuyée sur le marché local.' },
        { t: 'Vente & achat', d: 'Visites, négociation et suivi jusqu’à la signature chez le notaire.' },
        { t: 'Location & gestion', d: 'Recherche de locataires et gestion sereine de votre bien.' }
      ],
      cta: 'Estimer mon bien', section: 'Nos services'
    },
    assurance: {
      label: 'Agence d’assurance', icon: '🛡️', colors: ['#14325c', '#3aa17e', '#f2f6f9'],
      slogan: 'Bien protégé, sans mauvaises surprises.',
      intro: "{n} vous conseille pour protéger ce qui compte : votre famille, votre logement, votre véhicule et votre activité. Un interlocuteur proche de vous à {c}, joignable quand vous en avez besoin.",
      services: [
        { t: 'Auto & habitation', d: 'Des contrats adaptés à votre situation, expliqués simplement.' },
        { t: 'Santé & prévoyance', d: 'Une couverture qui vous protège vraiment, vous et vos proches.' },
        { t: 'Professionnels', d: 'Responsabilité civile, locaux, matériel : on sécurise votre activité.' }
      ],
      cta: 'Demander un devis', section: 'Nos solutions'
    }
  };

  const SHOP_MAP = {
    bakery: 'boulangerie', pastry: 'boulangerie', confectionery: 'boulangerie',
    hairdresser: 'coiffeur', barber: 'coiffeur',
    beauty: 'beaute', cosmetics: 'beaute', massage: 'beaute',
    tattoo: 'tatoueur', piercing: 'tatoueur',
    butcher: 'boucherie',
    convenience: 'epicerie', greengrocer: 'epicerie', deli: 'epicerie', cheese: 'epicerie',
    wine: 'epicerie', alcohol: 'epicerie', seafood: 'epicerie', farm: 'epicerie', health_food: 'epicerie',
    florist: 'fleuriste', garden_centre: 'fleuriste',
    car_repair: 'garage', tyres: 'garage', car: 'garage', motorcycle: 'garage',
    clothes: 'vetements', shoes: 'vetements', boutique: 'vetements', fashion_accessories: 'vetements', bag: 'vetements'
  };
  const AMENITY_MAP = { restaurant: 'restaurant', cafe: 'cafe', bar: 'cafe', pub: 'cafe', fast_food: 'fastfood' };
  const OFFICE_MAP = { lawyer: 'avocat', accountant: 'comptable', tax_advisor: 'comptable', estate_agent: 'immobilier', insurance: 'assurance' };

  /** Associe les tags OSM d'un élément à une clé de TRADES. */
  function tradeFromTags(tags) {
    tags = tags || {};
    if (tags.shop && SHOP_MAP[tags.shop]) return SHOP_MAP[tags.shop];
    if (tags.amenity && AMENITY_MAP[tags.amenity]) return AMENITY_MAP[tags.amenity];
    if (tags.office && OFFICE_MAP[tags.office]) return OFFICE_MAP[tags.office];
    if (tags.leisure === 'fitness_centre' || tags.leisure === 'sports_centre') return 'fitness';
    if (tags.tourism === 'hotel' || tags.tourism === 'guest_house' || tags.tourism === 'motel') return 'hotel';
    if (tags.craft) {
      if (tags.craft === 'bakery' || tags.craft === 'confectionery') return 'boulangerie';
      if (tags.craft === 'hairdresser') return 'coiffeur';
      if (tags.craft === 'butcher') return 'boucherie';
      return 'artisan';
    }
    if (tags.shop) return 'epicerie';
    return 'artisan';
  }

  /* ---------- Lien de maquette : base64url UTF-8 ---------- */
  // Format court, reconnu à son « - » initial (l'ancien, du JSON, commence toujours par « eyJ ») : champs dans un ordre fixe, morceaux fréquents remplacés par un seul octet.
  // Des liens sont déjà chez des clients : ne jamais réordonner ni retirer une entrée de FIELDS, DICT ou TRADES, seulement ajouter à la fin.
  const FIELDS = ['t', 'n', 'c', 'a', 'h', 'p', 'k', 's', 'pr', 'f', 'll'];
  const DICT = ['Mo-Fr ', 'Mo-Sa ', 'Tu-Sa ', 'Mo-Su ', 'Sa ', 'Su ', ':00-', ':30-', ':00', ':30', '; ', ' off', '+33 ', 'Rue ', 'Avenue ', 'Boulevard ', 'Place ', 'Boulangerie', 'Restaurant', 'Coiffure', ' de la ', ' de ', ' du ', ', 42', 'ment', 'eur', 'tion', 'rie'];
  const code = i => String.fromCharCode(i + 1); // caractères de contrôle, absents des vrais textes
  function encodeSite(obj) {
    const o = Object.assign({}, obj), ti = Object.keys(TRADES).indexOf(o.t);
    if (ti >= 0) o.t = ti;
    if (Array.isArray(o.f)) o.f = o.f.join(',');
    if (Array.isArray(o.ll)) o.ll = o.ll.map(n => Math.round(n * 1e5).toString(36)).join(',');
    const row = FIELDS.map(k => { const v = o[k]; delete o[k]; return v == null ? '' : String(v).replace(/[\u0000-\u001f]+/g, ' '); });
    let txt = row.join('\u001f') + (Object.keys(o).length ? '\u001f' + JSON.stringify(o) : '');
    txt = txt.replace(/\u001f+$/, '');
    DICT.forEach((w, i) => { txt = txt.split(w).join(code(i)); });
    return '-' + b64(txt);
  }
  /** Lien à envoyer au client : sans l'identifiant de la fiche, ni la position si ses photos sont déjà choisies. */
  function demoUrl(d) {
    const o = Object.assign({}, d); delete o.i;
    if (o.g && o.g.length) delete o.ll;
    return new URL('demo.html', g.location.href).href.split(/[?#]/)[0] + '#' + encodeSite(o);
  }
  function unpack(txt) {
    DICT.forEach((w, i) => { txt = txt.split(code(i)).join(w); });
    const row = txt.split('\u001f'), o = row[FIELDS.length] ? JSON.parse(row[FIELDS.length]) : {};
    FIELDS.forEach((k, i) => { if (row[i]) o[k] = row[i]; });
    if (/^\d+$/.test(o.t)) o.t = Object.keys(TRADES)[o.t];
    if (o.s) o.s = +o.s;
    if (o.pr) o.pr = 1;
    if (o.f) o.f = o.f.split(',');
    if (o.ll) o.ll = o.ll.split(',').map(n => parseInt(n, 36) / 1e5);
    return o;
  }
  function b64(txt) {
    const bytes = new TextEncoder().encode(txt);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeSite(str) {
    try {
      str = String(str || '').replace(/^#/, '').trim();
      if (!str) return null;
      const short = str[0] === '-';
      let raw = str.slice(short ? 1 : 0).replace(/-/g, '+').replace(/_/g, '/');
      while (raw.length % 4) raw += '=';
      const bin = atob(raw);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const txt = new TextDecoder().decode(bytes), obj = short ? unpack(txt) : JSON.parse(txt);
      return obj && typeof obj === 'object' ? obj : null;
    } catch (e) { return null; }
  }

  /* ---------- Horaires OSM -> français ---------- */
  const OSM_DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  const FR_DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  function fmtTime(h, m) { return String(+h) + 'h' + (m === '00' ? '' : m); }

  /** Renvoie [{day:'Lundi', text:'9h – 12h, 14h – 19h'}…] ou null si illisible. */
  function parseOSMHours(str) {
    if (!str || typeof str !== 'string') return null;
    const s = str.trim();
    if (s === '24/7') return FR_DAYS.map(d => ({ day: d, text: 'Ouvert 24h/24' }));
    const res = new Array(7).fill(null);
    let any = false;
    const dayRe = /^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)+)(.*)$/;
    // « Mo-Fr 09:00-12:00, Sa 10:00-12:00 » : après une heure, « , jour » ouvre une règle qui s'ajoute aux précédentes
    for (let rule of s.replace(/(:\d\d)\s*,\s*(?=(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)\b)/g, '$1;+').split(';')) {
      const add = rule[0] === '+';
      rule = rule.replace(/^\+/, '').trim();
      if (!rule) continue;
      const m = rule.match(dayRe);
      let daysPart = 'Mo-Su', timePart = rule;
      if (m) { daysPart = m[1]; timePart = m[2]; }
      const days = new Set();
      daysPart.split(',').forEach(seg => {
        seg = seg.trim();
        if (!seg) return;
        const parts = seg.split('-').map(x => x.trim());
        const i = OSM_DAYS.indexOf(parts[0]);
        if (i < 0) return;
        if (parts[1]) {
          const j = OSM_DAYS.indexOf(parts[1]);
          if (j < 0) return;
          let k = i, guard = 0;
          while (guard++ < 8) { days.add(k); if (k === j) break; k = (k + 1) % 7; }
        } else days.add(i);
      });
      if (!days.size) continue;
      timePart = timePart.trim();
      if (/^(off|closed)\b/i.test(timePart)) { days.forEach(d => { res[d] = 'Fermé'; }); any = true; continue; }
      const ranges = [];
      const re = /(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/g;
      let r;
      while ((r = re.exec(timePart))) ranges.push(fmtTime(r[1], r[2]) + ' – ' + fmtTime(r[3], r[4]));
      if (!ranges.length) continue;
      days.forEach(d => { res[d] = (add && res[d] && res[d] !== 'Fermé' ? res[d] + ', ' : '') + ranges.join(', '); });
      any = true;
    }
    if (!any) return null;
    return FR_DAYS.map((d, i) => ({ day: d, text: res[i] || 'Fermé' }));
  }

  /** Lien d'appel : OSM sépare parfois plusieurs numéros par « ; », on appelle le premier. */
  const telHref = s => 'tel:' + String(s).trim().split(/[;,/]/)[0].replace(/[^\d+]/g, '');

  /** Enregistre dans localStorage. Mémoire pleine : on retire les scans les plus anciens (retéléchargeables) plutôt que de perdre un statut, une note ou une facture. */
  function save(k, v) {
    const s = JSON.stringify(v), store = g.localStorage;
    try { store.setItem(k, s); return true; } catch (e) { /* pleine ou bloquée */ }
    try {
      const age = x => { try { return JSON.parse(store.getItem(x)).ts || 0; } catch (e) { return 0; } };
      const scans = Object.keys(store).filter(x => x.startsWith('vr_scan3_') && x !== k).map(x => [age(x), x]).sort((a, b) => a[0] - b[0]);
      for (const [, old] of scans) {
        store.removeItem(old);
        try { store.setItem(k, s); return true; } catch (e) { /* encore pleine */ }
      }
    } catch (e) { /* stockage bloqué */ }
    return false;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fillText(tpl, d) {
    return String(tpl || '').replace(/\{n\}/g, d.n || 'notre maison').replace(/\{c\}/g, d.c || 'votre quartier');
  }

  /* ---------- Design propre à chaque métier ----------
     layout : famille de mise en page ; fonts : [titres, texte] (Google Fonts) ;
     slogans : 3 variantes ; extra : section spécifique au métier (titre + 4 éléments). */
  const DESIGN = {
    boulangerie: { layout: 'atelier', fonts: ['Young Serif', 'Nunito'],
      slogans: ['Du pain chaud, pétri ici, chaque matin.', 'Le bon goût du pain, de l’aube jusqu’au soir.', 'La boulangerie du quartier, tout simplement.'],
      extra: { t: 'Les incontournables', i: [['Baguette de tradition', 'Croûte dorée, mie alvéolée'], ['Pain au levain', 'Se garde plusieurs jours'], ['Croissant au beurre', 'Feuilleté le matin même'], ['Tarte du moment', 'Selon la saison']] } },
    restaurant: { layout: 'menu', fonts: ['Playfair Display:wght@700', 'Lato'],
      slogans: ['Une cuisine de saison, une table où l’on revient.', 'Le goût du fait maison, midi et soir.', 'Ici, on cuisine ce que le marché offre de meilleur.'],
      extra: { t: 'Un aperçu de la carte', i: [['Entrée du marché', 'Légumes de saison et herbes fraîches'], ['Plat du jour', 'Cuisiné le matin, servi le midi'], ['Pièce du boucher', 'Garniture maison'], ['Dessert maison', 'La gourmandise du chef']] } },
    cafe: { layout: 'menu', fonts: ['DM Serif Display', 'DM Sans'],
      slogans: ['Le comptoir du quartier, du premier café au dernier verre.', 'Une pause, un sourire, un bon café.', 'Votre deuxième salon, en plein cœur du quartier.'],
      extra: { t: 'Au comptoir', i: [['Espresso & cafés', 'Torréfaction artisanale'], ['Chocolat chaud maison', 'À l’ancienne'], ['Tartines & croques', 'Pain frais du quartier'], ['Planche à partager', 'Pour l’apéro en terrasse']] } },
    fastfood: { layout: 'menu', fonts: ['Archivo Black', 'Archivo'],
      slogans: ['Généreux, rapide, et préparé devant vous.', 'Faim de loup ? On s’occupe de tout.', 'Le bon plan du quartier pour bien manger vite.'],
      extra: { t: 'Les best-sellers', i: [['Le classique', 'Pain brioché, sauce maison'], ['Le croustillant', 'Poulet pané minute'], ['Frites fraîches', 'Coupées sur place'], ['Menu étudiant', 'Plat + boisson']] } },
    coiffeur: { layout: 'salon', fonts: ['Syne:wght@700', 'Manrope'],
      slogans: ['La coupe qui vous ressemble, sans prise de tête.', 'Repartez avec le sourire… et la bonne coupe.', 'Vos cheveux entre des mains attentives.'],
      extra: { t: 'Les prestations', i: [['Coupe femme', '1 h'], ['Coupe homme', '30 min'], ['Couleur', '1 h 30'], ['Balayage', '2 h']] } },
    beaute: { layout: 'salon', fonts: ['Cormorant Garamond:wght@600', 'Jost'],
      slogans: ['Une parenthèse de douceur, rien que pour vous.', 'Prenez le temps de prendre soin de vous.', 'La beauté au naturel, à deux pas de chez vous.'],
      extra: { t: 'La carte des soins', i: [['Soin visage éclat', '1 h'], ['Manucure', '45 min'], ['Vernis semi-permanent', '1 h'], ['Épilation jambes', '30 min']] } },
    tatoueur: { layout: 'salon', dark: true, fonts: ['Pirata One', 'Space Grotesk'],
      slogans: ['Votre histoire, à l’encre, pour toujours.', 'Des pièces uniques, dessinées pour vous.', 'L’art sur la peau, avec soin et respect.'],
      extra: { t: 'Comment ça se passe', i: [['Premier échange', 'On parle de votre idée'], ['Dessin', 'On l’ajuste ensemble'], ['Séance', 'Matériel stérile à usage unique'], ['Cicatrisation', 'Conseils et suivi offerts']] } },
    boucherie: { layout: 'atelier', fonts: ['Alfa Slab One', 'Source Sans 3'],
      slogans: ['De belles viandes, coupées devant vous.', 'Le savoir-faire du boucher, la confiance en plus.', 'Des produits choisis, des conseils sincères.'],
      extra: { t: 'À l’étal cette semaine', i: [['Côte de bœuf maturée', 'À griller ou au four'], ['Volaille fermière', 'Élevée en plein air'], ['Saucisses maison', 'Recettes de l’atelier'], ['Plats cuisinés', 'Prêts à réchauffer']] } },
    epicerie: { layout: 'atelier', fonts: ['Fraunces:wght@700', 'Work Sans'],
      slogans: ['Tout ce qu’il faut, juste à côté de chez vous.', 'L’épicerie qui dépanne et qui régale.', 'Des produits frais et des trouvailles gourmandes.'],
      extra: { t: 'Dans nos rayons', i: [['Fruits & légumes', 'De saison, arrivés frais'], ['Fromages & crèmerie', 'À la coupe'], ['Boissons', 'Pour toutes les occasions'], ['Saveurs du monde', 'Épices et spécialités']] } },
    fleuriste: { layout: 'atelier', fonts: ['Italiana', 'Mulish'],
      slogans: ['Des fleurs fraîches pour dire ce que les mots ne disent pas.', 'Chaque bouquet raconte une histoire.', 'La poésie des fleurs, composée pour vous.'],
      extra: { t: 'Nos compositions', i: [['Bouquet de saison', 'Fleurs choisies chaque semaine'], ['Composition en coupe', 'Pour offrir ou décorer'], ['Plantes vertes', 'Faciles à vivre'], ['Deuil', 'Compositions livrées avec délicatesse']] } },
    garage: { layout: 'workshop', dark: true, fonts: ['Oswald:wght@600', 'Roboto'],
      slogans: ['Votre voiture entre de bonnes mains.', 'Un devis clair avant chaque intervention.', 'Le garage de confiance du quartier.'],
      extra: { t: 'Ce qu’on vérifie pour vous', i: [['Niveaux & filtres', 'Huile, liquides, filtres'], ['Freinage', 'Plaquettes, disques, liquide'], ['Pneumatiques', 'Usure, pression, parallélisme'], ['Diagnostic', 'Lecture électronique des défauts']] } },
    vetements: { layout: 'boutique', fonts: ['Bodoni Moda:wght@600', 'Inter Tight'],
      slogans: ['Des pièces choisies, un style bien à vous.', 'La mode qu’on ne croise pas partout.', 'Des coups de cœur, toute l’année.'],
      extra: { t: 'Le vestiaire', i: [['Le quotidien', 'Des basiques bien coupés'], ['Maille & manteaux', 'Pour les jours frais'], ['Accessoires', 'La touche qui change tout'], ['Idées cadeaux', 'Et cartes cadeaux']] } },
    artisan: { layout: 'atelier', fonts: ['Zilla Slab:wght@600', 'IBM Plex Sans'],
      slogans: ['Le savoir-faire local, du devis à la finition.', 'Du travail bien fait, près de chez vous.', 'Un artisan qui tient parole.'],
      extra: { t: 'Nos domaines', i: [['Rénovation', 'Remise à neuf soignée'], ['Sur mesure', 'Conçu pour votre intérieur'], ['Réparation', 'Intervention rapide'], ['Conseil', 'Le bon choix de matériaux']] } },
    fitness: { layout: 'energy', dark: true, fonts: ['Anton', 'Barlow'],
      slogans: ['Bougez plus, sentez-vous mieux, à votre rythme.', 'Votre meilleure version commence ici.', 'Une salle où chacun a sa place.'],
      extra: { t: 'La semaine type', i: [['Lundi', 'Renforcement full body'], ['Mercredi', 'Cardio training'], ['Vendredi', 'Mobilité & étirements'], ['Samedi', 'Circuit en groupe']] } },
    hotel: { layout: 'stay', fonts: ['Cormorant:wght@600', 'Karla'],
      slogans: ['Un séjour au calme, comme chez des amis.', 'Posez vos valises, on s’occupe du reste.', 'Le charme d’une adresse où l’on vous connaît.'],
      extra: { t: 'Nos chambres', i: [['Chambre double', 'Grand lit, salle d’eau privée'], ['Chambre twin', 'Deux lits, idéale entre amis'], ['Chambre familiale', 'Jusqu’à 4 personnes'], ['Petit-déjeuner', 'Servi chaque matin']] } },
    avocat: { layout: 'pro', fonts: ['Libre Caslon Text:wght@700', 'Source Sans 3'],
      slogans: ['Vous défendre avec rigueur et vous expliquer avec clarté.', 'Un conseil juridique clair, humain et engagé.', 'Vos droits, défendus avec exigence.'],
      extra: { t: 'Pourquoi nous choisir', i: [['Un premier rendez-vous', 'Pour faire le point sur votre situation'], ['Des honoraires clairs', 'Annoncés avant toute démarche'], ['Un interlocuteur unique', 'Qui connaît votre dossier'], ['Des nouvelles régulières', 'Vous savez toujours où en est l’affaire']] } },
    comptable: { layout: 'pro', fonts: ['IBM Plex Serif:wght@600', 'IBM Plex Sans'],
      slogans: ['Vos chiffres en ordre, votre esprit tranquille.', 'La comptabilité sans prise de tête.', 'Un expert proche de vous et de votre activité.'],
      extra: { t: 'Notre engagement', i: [['Réponse sous 48 h', 'À toutes vos questions'], ['Outils en ligne', 'Simples et sécurisés'], ['Forfait clair', 'Sans mauvaise surprise'], ['Point régulier', 'Pour piloter votre activité']] } },
    immobilier: { layout: 'pro', fonts: ['Sora:wght@600', 'Karla'],
      slogans: ['Votre projet immobilier, entre des mains locales.', 'Vendre, acheter, louer : on connaît le quartier.', 'L’immobilier, avec quelqu’un qui vous écoute.'],
      extra: { t: 'Notre méthode', i: [['Estimation rapide', 'Appuyée sur les ventes du secteur'], ['Visites qualifiées', 'Seulement des acheteurs sérieux'], ['Mise en valeur', 'Photos et annonces soignées'], ['Suivi complet', 'Jusqu’à la signature']] } },
    assurance: { layout: 'pro', fonts: ['Plus Jakarta Sans:wght@800', 'Plus Jakarta Sans'],
      slogans: ['Bien protégé, sans mauvaises surprises.', 'Une assurance expliquée simplement.', 'Un conseiller proche, quand vous en avez besoin.'],
      extra: { t: 'Notre accompagnement', i: [['Comparaison', 'Plusieurs offres étudiées pour vous'], ['Devis rapide', 'Sous 24 à 48 h'], ['Sinistres', 'On vous accompagne pas à pas'], ['Proximité', 'Un conseiller qui vous connaît']] } }
  };
  Object.keys(DESIGN).forEach(k => Object.assign(TRADES[k], DESIGN[k]));

  /* ---------- Précisions tirées des tags OSM ---------- */
  const CUISINE = {
    italian: 'Cuisine italienne', pizza: 'Pizzeria', french: 'Cuisine française', regional: 'Cuisine régionale', japanese: 'Cuisine japonaise',
    sushi: 'Sushis', chinese: 'Cuisine chinoise', vietnamese: 'Cuisine vietnamienne', thai: 'Cuisine thaïe', asian: 'Cuisine asiatique',
    indian: 'Cuisine indienne', lebanese: 'Cuisine libanaise', moroccan: 'Cuisine marocaine', tunisian: 'Cuisine tunisienne',
    algerian: 'Cuisine algérienne', senegalese: 'Cuisine sénégalaise', african: 'Cuisine africaine', turkish: 'Cuisine turque',
    greek: 'Cuisine grecque', spanish: 'Cuisine espagnole', portuguese: 'Cuisine portugaise', mexican: 'Cuisine mexicaine',
    kebab: 'Kebab', burger: 'Burgers', sandwich: 'Sandwichs', crepe: 'Crêperie', seafood: 'Poissons & fruits de mer',
    steak_house: 'Grillades', coffee_shop: 'Coffee shop', tea: 'Salon de thé', ice_cream: 'Glacier', bagel: 'Bagels', tacos: 'Tacos',
    korean: 'Cuisine coréenne', couscous: 'Couscous', poke: 'Poké', vegan: 'Cuisine vegan', vegetarian: 'Cuisine végétarienne'
  };
  const SUB = {
    'shop=barber': 'Barbier', 'shop=pastry': 'Pâtisserie', 'shop=confectionery': 'Confiserie', 'shop=cheese': 'Fromagerie',
    'shop=wine': 'Cave à vins', 'shop=alcohol': 'Cave', 'shop=greengrocer': 'Primeur', 'shop=deli': 'Traiteur', 'shop=seafood': 'Poissonnerie',
    'shop=health_food': 'Épicerie bio', 'shop=farm': 'Produits de la ferme', 'shop=shoes': 'Chaussures', 'shop=tyres': 'Pneumatiques',
    'shop=motorcycle': 'Moto', 'shop=garden_centre': 'Jardinerie', 'shop=massage': 'Massages', 'shop=piercing': 'Piercing',
    'beauty=nails': 'Onglerie', 'amenity=bar': 'Bar', 'amenity=pub': 'Pub', 'tourism=guest_house': 'Chambres d’hôtes',
    'office=tax_advisor': 'Conseil fiscal', 'craft=carpenter': 'Menuiserie', 'craft=plumber': 'Plomberie', 'craft=electrician': 'Électricité',
    'craft=painter': 'Peinture', 'craft=locksmith': 'Serrurerie', 'craft=tailor': 'Retouches & couture', 'craft=shoemaker': 'Cordonnerie',
    'craft=photographer': 'Photographe', 'craft=roofer': 'Couverture', 'craft=tiler': 'Carrelage', 'craft=gardener': 'Paysagiste',
    'craft=hvac': 'Chauffage & climatisation', 'craft=upholsterer': 'Tapisserie', 'craft=watchmaker': 'Horlogerie', 'craft=jeweller': 'Bijouterie'
  };
  function subLabel(tags) {
    tags = tags || {};
    if (tags.cuisine) {
      const c = String(tags.cuisine).split(';')[0].trim().toLowerCase();
      if (CUISINE[c]) return CUISINE[c];
    }
    for (const k of ['beauty', 'shop', 'amenity', 'tourism', 'office', 'craft']) {
      if (tags[k] && SUB[k + '=' + tags[k]]) return SUB[k + '=' + tags[k]];
    }
    return '';
  }
  const FEATURES = {
    ter: 'Terrasse', emp: 'À emporter', liv: 'Livraison', pmr: 'Accessible en fauteuil', wifi: 'Wi-Fi', cb: 'Carte bancaire',
    veg: 'Options végétariennes', vgn: 'Options vegan', hal: 'Halal', clim: 'Climatisé', resa: 'Sur réservation', bio: 'Bio'
  };
  function featuresFromTags(t) {
    t = t || {};
    const yes = v => /^(yes|only|designated)$/.test(String(v || ''));
    const f = [];
    if (yes(t.outdoor_seating)) f.push('ter');
    if (yes(t.takeaway)) f.push('emp');
    if (yes(t.delivery)) f.push('liv');
    if (yes(t.wheelchair)) f.push('pmr');
    if (/^(wlan|yes|wifi)$/.test(t.internet_access || '')) f.push('wifi');
    if (yes(t['payment:cards']) || yes(t['payment:credit_cards']) || yes(t['payment:debit_cards'])) f.push('cb');
    if (yes(t['diet:vegetarian'])) f.push('veg');
    if (yes(t['diet:vegan'])) f.push('vgn');
    if (yes(t['diet:halal'])) f.push('hal');
    if (yes(t.air_conditioning)) f.push('clim');
    if (/^(yes|required|recommended|only)$/.test(t.reservation || '')) f.push('resa');
    if (yes(t.organic)) f.push('bio');
    return f;
  }

  /* ---------- Variation propre à chaque commerce ---------- */
  function hashStr(s) {
    let h = 2166136261;
    for (const ch of String(s || '')) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  /** Variante 0/1/2 : choisie par le bouton « Autre style », sinon déduite du nom. */
  function variantOf(d) {
    if (d && d.s != null && [0, 1, 2].includes(+d.s)) return +d.s;
    return hashStr(d && d.n) % 3;
  }
  function hexToHsl(hex) {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g2 = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g2, b), mn = Math.min(r, g2, b), l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g2 - b) / d + (g2 < b ? 6 : 0) : mx === g2 ? (b - r) / d + 2 : (r - g2) / d + 4; h *= 60;
    }
    return [h, s * 100, l * 100];
  }
  function hsl(h, s, l) { return `hsl(${(((h % 360) + 360) % 360).toFixed(1)} ${Math.max(0, Math.min(100, s)).toFixed(1)}% ${Math.max(0, Math.min(100, l)).toFixed(1)}%)`; }
  /** Palette [principale, accent, fond] légèrement décalée selon la variante. */
  function paletteFor(trade, v) {
    const [p, a, bg] = trade.colors;
    if (!v) return [p, a, bg];
    const sh = v === 1 ? 16 : -16;
    const P = hexToHsl(p), A = hexToHsl(a), B = hexToHsl(bg);
    return [hsl(P[0] + sh, P[1], P[2] + (v === 1 ? 4 : -3)), hsl(A[0] - sh, A[1], A[2]), hsl(B[0] + sh, B[1], B[2] + (v === 2 ? -1.5 : 0))];
  }


  /* Vraies photos libres de droits (Unsplash, licence gratuite) — 6 par métier */
  // Gros plans seulement : une façade ou une salle montrerait le local d'un autre commerce
  const PHOTOS = {
    boulangerie: ['1627308595181-fa2b6f5f04e9', '1627308593341-d886acdc06a2', '1555507036-ab1f4038808a', '1788240239606-850e0a7edd65', '1656237464012-7e22a14401ad', '1649675602217-416a4fafcecb'],
    restaurant: ['1504674900247-0877df9cc836', '1467003909585-2f8a72700288', '1540189549336-e6e99c3679fe', '1476224203421-9ac39bcb3327', '1432139555190-58524dae6a55', '1551024506-0bccd828d307'],
    cafe: ['1495474472287-4d71bcdd2085', '1509042239860-f550ce710b93', '1514432324607-a09d9b4aefdd', '1497935586351-b67a49e012bf', '1514362545857-3bc16c4c7d1b', '1551024709-8f23befc6f87'],
    fastfood: ['1766589220952-206ab9818977', '1596956470007-2bf6095e7e16', '1610970878459-a0e464d7592b', '1766589221281-661e1398e721', '1550547660-d9450f859349', '1499028344343-cd173ffc68a9'],
    coiffeur: ['1599351431202-1e0f0137899a', '1574015974293-817f0ebebb74', '1634449571010-02389ed0f9b0', '1562322140-8baeececf3df', '1522337360788-8b13dee7a37e', '1503951914875-452162b0f3f1'],
    beaute: ['1531299204812-e6d44d9a185c', '1506003094589-53954a26283f', '1519823551278-64ac92734fb1', '1598556146869-aeb261893c35', '1544717304-a2db4a7b16ee', '1600334129128-685c5582fd35'],
    tatoueur: ['1597852075234-fd721ac361d3', '1598371839696-5c5bb00bdc28', '1565058379802-bbe93b2f703a', '1611501275019-9b5cda994e8d', '1687704487660-8f4bdf39f75a'],
    boucherie: ['1602470521007-20293bd1fd31', '1607623814075-e51df1bdc82f', '1603048297172-c92544798d5a', '1558030006-450675393462', '1786812594035-d9ff77d0ecb2', '1544025162-d76694265947'],
    epicerie: ['1610832958506-aa56368176cf', '1518843875459-f738682238a6', '1488459716781-31db52582fe9', '1542838132-92c53300491e', '1601600576337-c1d8a0d1373c', '1723135723594-471b5f5cc233'],
    fleuriste: ['1487530811176-3780de880c2d', '1526047932273-341f2a7631f9', '1455659817273-f96807779a8a', '1519378058457-4c29a0a2efac', '1490750967868-88aa4486c946', '1619954428481-32c125ae19f8'],
    garage: ['1632733711679-529326f6db12', '1487754180451-c456f719a1fc', '1486262715619-67b85e0b08d3', '1498887960847-2a5e46312788', '1645445522156-9ac06bc7a767'],
    vetements: ['1489987707025-afc232f7ea0f', '1523381210434-271e8be1f52b', '1583316174775-bd6dc0e9f298', '1434389677669-e08b4cac3105', '1556905055-8f358a7a47b2', '1445205170230-053b83016050'],
    artisan: ['1779031242515-205111711b23', '1553051021-9f94520a6cad', '1761544775659-aaa6fa2e5b3d', '1786480390442-ae9ce7db4c7e', '1759523146335-0069847ceb16'],
    fitness: ['1517836357463-d25dfeac3438', '1571019613454-1cb2f99b2d8b', '1597076545399-91a3ff0e71b3', '1518611012118-696072aa579a'],
    hotel: ['1504754524776-8f4f37790ca0', '1759264244746-140bbbc54e1b', '1584100936595-c0654b55a2e2', '1533089860892-a7c6f0a88666', '1600334129128-685c5582fd35'],
    avocat: ['1450101499163-c8848c66ca85', '1505664194779-8beaceb93744', '1423592707957-3b212afa6733', '1758518731462-d091b0b4ed0d', '1505664063603-28e48ca204eb'],
    comptable: ['1787532378729-fe4241197405', '1713947503588-8ff8196dc4a3', '1664382951020-41874ae61a44', '1706169582307-8ae586631e8a', '1511376868136-742c0de8c9a8'],
    immobilier: ['1600210491892-03d54c0aaf87', '1613545325278-f24b0cae1224', '1507089947368-19c1da9775ae', '1502005229762-cf1b2da7c5d6', '1638885930125-85350348d266', '1564078516393-cf04bd966897'],
    assurance: ['1600427652630-f97cc4db10cd', '1450101499163-c8848c66ca85', '1568992688065-536aad8a12f6', '1681949101473-9aea8b928a55', '1758691737568-a1572060ce5a']
  };
  const photoUrl = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w || 1600}&q=75`;

  /* Avis d'exemple par métier (affichés comme exemples, jamais comme de vrais avis) */
  const REVIEWS = {
    boulangerie: ['Le pain au levain est incroyable, la croûte craque comme il faut. On fait le détour exprès.', 'Viennoiseries pur beurre, accueil souriant même à 7h du matin. Notre boulangerie de quartier !', 'La meilleure baguette du coin, toujours bien cuite. Les tartes du week-end sont un régal.', 'Produits faits maison, ça se sent. Mention spéciale pour les croissants.'],
    restaurant: ['Une cuisine de saison soignée, des assiettes magnifiques et un service aux petits soins.', 'Soirée parfaite : cadre chaleureux, plats généreux, desserts mémorables. On reviendra.', 'Produits frais, cuisson parfaite, carte des vins bien pensée. Une très belle adresse.', 'Accueil attentionné et rapport qualité-prix remarquable pour le midi.'],
    cafe: ['Le meilleur café de la ville, et les pâtisseries maison sont à tomber.', 'Endroit cosy, parfait pour travailler ou se poser. Le latte est excellent.', 'Barista passionné, ambiance douce, on s’y sent comme à la maison.', 'Brunch généreux et vraiment bon. Réservez le dimanche !'],
    fastfood: ['Burgers ultra généreux, pain moelleux, frites maison croustillantes. Top !', 'Rapide, bon et pas cher. La sauce maison fait toute la différence.', 'Produits frais et service efficace, même à l’heure de pointe.', 'Mon adresse préférée pour un repas sur le pouce, jamais déçu.'],
    coiffeur: ['Coupe impeccable et vrais conseils, je ressors à chaque fois ravie.', 'Équipe à l’écoute, ambiance détendue, résultat au-delà de mes attentes.', 'Enfin un salon qui maîtrise la couleur ! Mon balayage est parfait.', 'Ponctuel, précis, de bon conseil. Je recommande les yeux fermés.'],
    beaute: ['Un vrai moment de détente, soin du visage exceptionnel. Peau éclatante pendant des jours.', 'Cadre apaisant, praticienne aux mains de fée. Je ne vais plus ailleurs.', 'Accueil chaleureux, produits de qualité, résultat visible dès la première séance.', 'Massage parfait, hygiène irréprochable, on se sent bichonnée.'],
    tatoueur: ['Artiste talentueux qui a su sublimer mon idée. Trait propre, cicatrisation parfaite.', 'Studio d’une propreté impeccable, conseils précis, ambiance très pro.', 'Mon troisième tatouage ici, toujours aussi bluffant. Merci pour la patience.', 'À l’écoute, rassurant pour un premier tatouage, résultat magnifique.'],
    boucherie: ['Viande d’exception et conseils de cuisson précieux. Le boucher connaît son métier.', 'Les colis du week-end sont parfaits pour les grandes tablées. Qualité au rendez-vous.', 'Accueil familial, produits de la région, on sent la passion.', 'Sa côte de bœuf maturée est une merveille. Adresse incontournable.'],
    epicerie: ['Une sélection de produits fins introuvables ailleurs, et toujours de bons conseils.', 'Petite épicerie pleine de trésors, accueil adorable. Parfait pour les cadeaux.', 'Produits locaux de qualité, fruits et légumes vraiment frais.', 'On y trouve tout, avec le sourire en prime. Indispensable dans le quartier.'],
    fleuriste: ['Des bouquets d’une élégance rare, composés avec beaucoup de goût.', 'Fleurs fraîches qui tiennent longtemps, conseils avisés. Une artiste !', 'Elle a réalisé les fleurs de notre mariage : sublime, tout le monde en parle encore.', 'Accueil charmant, livraison ponctuelle, compositions toujours originales.'],
    garage: ['Diagnostic honnête, prix annoncé respecté, voiture prête à l’heure.', 'Enfin un garagiste de confiance ! Travail soigné et explications claires.', 'Réactif et efficace, ils m’ont dépanné le jour même.', 'Bon rapport qualité-prix, équipe sympathique et compétente.'],
    vetements: ['Une sélection pointue et de très bons conseils, je trouve toujours la pièce parfaite.', 'Boutique superbe, pièces de qualité, accueil très attentionné.', 'Des marques qu’on ne voit pas ailleurs et des retouches offertes. Top.', 'Conseils sincères, sans pression. Ma boutique préférée de la ville.'],
    artisan: ['Travail d’une grande qualité, délais respectés, chantier laissé propre.', 'Artisan sérieux et de bon conseil, le résultat est superbe.', 'Devis clair, aucune mauvaise surprise. Je referai appel à lui sans hésiter.', 'Un vrai savoir-faire, et beaucoup d’écoute sur nos envies.'],
    fitness: ['Salle propre, coachs motivants, ambiance au top. J’ai enfin trouvé ma salle.', 'Matériel récent et bien entretenu, cours collectifs variés.', 'Suivi personnalisé efficace : résultats visibles en quelques semaines.', 'Horaires larges et esprit familial, on s’y sent bien.'],
    hotel: ['Chambre magnifique, literie parfaite, petit-déjeuner délicieux. Séjour inoubliable.', 'Accueil aux petits soins et décoration raffinée. Une adresse à garder précieusement.', 'Calme absolu, emplacement idéal, personnel d’une grande gentillesse.', 'Tout était parfait, du check-in au départ. On reviendra.'],
    avocat: ['Maître à l’écoute, explications claires et grande réactivité. Dossier gagné.', 'Professionnalisme et humanité dans une période difficile. Merci.', 'Honoraires transparents, stratégie efficace. Je recommande vivement.', 'Disponible, rigoureux et rassurant tout au long de la procédure.'],
    comptable: ['Cabinet réactif et pédagogue, ma comptabilité n’est plus une source de stress.', 'De vrais conseils pour développer mon activité, pas seulement des chiffres.', 'Toujours disponible et précis. Un partenaire précieux pour mon entreprise.', 'Création de société accompagnée de A à Z, parfait.'],
    immobilier: ['Vente réalisée en un temps record, au juste prix. Agence très professionnelle.', 'Suivi impeccable et vraie connaissance du quartier. Merci pour tout.', 'Ils ont trouvé l’appartement de nos rêves. Écoute et réactivité.', 'Estimation juste, conseils honnêtes, communication parfaite.'],
    assurance: ['Conseiller à l’écoute qui a trouvé la meilleure formule pour ma famille.', 'Sinistre pris en charge rapidement, sans paperasse inutile.', 'Des économies réelles sur mes contrats et un vrai suivi.', 'Disponible et clair, enfin un assureur qui explique.']
  };
  const REVIEW_NAMES = ['Camille R.', 'Julien M.', 'Sophie L.', 'Karim B.', 'Nadia T.', 'Thomas D.', 'Léa F.', 'Mehdi A.', 'Claire V.', 'Antoine G.', 'Inès K.', 'Paul H.', 'Sarah N.', 'Youssef E.'];

  /* Photo du commerce d’après OSM (image / wikimedia_commons), seulement en https */
  function photoFromTags(t) {
    const c = String(t.wikimedia_commons || t.image || '').trim();
    const m = /^(?:File:|https:\/\/commons\.wikimedia\.org\/wiki\/File:)(.+)$/i.exec(c);
    if (m) {
      let f = m[1];
      try { f = decodeURIComponent(f); } catch (e) { /* nom déjà décodé */ }
      return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(f.replace(/ /g, '_')) + '?width=1600';
    }
    return /^https:\/\/[^\s"'<>]+\.(jpe?g|png|webp)(\?[^\s"'<>]*)?$/i.test(c) ? c : '';
  }

  /* Commerces qui ont fourni leurs photos (dossier photos/, la première sert de grande image) et leurs vrais textes */
  const SHOPS = [
    { name: 'gaia', city: 'roanne', trades: ['cafe', 'restaurant', 'fastfood'], dir: 'gaia', files: ['planche', 'logo', 'carte', 'planches', 'cocktails', 'vins', 'boissons'],
      x: { sl: 'Un verre, une planche, entre amis.', in: 'Au Gaïa, à Roanne, on se retrouve autour d’un cocktail, d’un verre de vin et d’une planche à partager, dans une ambiance chaleureuse.',
        s0t: 'Planches à partager', s0d: 'Fromages, charcuteries, mixte ou bowl de légumes.', s1t: 'Cocktails', s1d: 'Paloma, Margarita, Mojito, Spritz… et quatre recettes sans alcool.', s2t: 'Vins & champagnes', s2d: 'Blancs, rouges et rosés, dont un Côte Roannaise, au verre ou à la bouteille.',
        et: 'La carte des planches', e0a: 'Bowl de légumes', e0b: '10 €', e1a: 'Planche de fromages', e1b: '12 €', e2a: 'Planche charcuteries', e2b: '12 €', e3a: 'Planche mixte', e3b: '18 €' } }
  ];
  function shopOf(d) {
    const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/);
    const s = SHOPS.find(x => x.trades.includes(d.t) && norm(d.n).includes(x.name) && norm(d.c).includes(x.city));
    return s ? { g: s.files.map(f => 'https://novazone-pi.vercel.app/photos/' + s.dir + '/' + f + '.jpg'), x: s.x } : { g: [], x: {} };
  }

  /* ---------- Abonnement (SaaS) ---------- */
  // Liens de paiement Stripe (Payment Links) : à coller ici une fois créés dans le tableau de bord Stripe.
  // Dans Stripe, régler la redirection après paiement sur : <site>/index.html?paye=<id de la formule>
  const PLANS = [
    { id: 'mois', name: 'Éclaireur', months: 1, price: 14.9, per: '/ mois', note: 'Pour tester dans ton secteur', perks: ['5 villes par mois', 'Tous les commerces de ces villes', 'Maquettes et scripts illimités', '5 mails en 1 clic par jour', 'Devis'], link: 'https://buy.stripe.com/8x2fZ9dLDbCJ2LX41lb7y03' },
    { id: 'trimestre', name: 'Prospecteur', months: 3, price: 34.9, per: '/ 3 mois', note: 'soit 11,63 € / mois', perks: ['Toutes les villes de 10 pays', 'Tous les commerces, maquettes et scripts', '20 mails en 1 clic par jour', '⭐ Prospects avec chance', 'Devis et factures'], link: 'https://buy.stripe.com/eVqaEP6jb8qxeuF9lFb7y04', best: true },
    { id: 'annee', name: 'Agence', months: 12, price: 99, per: '/ an', note: 'soit 8,25 € / mois', perks: ['Tout ce que contient Prospecteur', '50 mails en 1 clic par jour', 'Export de tes listes (CSV)'], link: 'https://buy.stripe.com/28E00b4b3dKRfyJ1Tdb7y05' }
  ];
  // Informations légales affichées sur legal.html : à compléter (une valeur vide s'affiche « à compléter »).
  const LEGAL = {
    editeur: 'Rayan Samnani (Edoxxe)',          // Prénom Nom (ou raison sociale)
    statut: 'Entrepreneur individuel (micro-entreprise)',
    siret: 'en cours d’immatriculation',
    adresse: '5 boulevard Charles Gallet, 42120 Le Coteau, France',          // adresse de domiciliation
    email: 'rayan42of@gmail.com',            // e-mail de contact affiché publiquement
    mediateur: '',        // nom et site du médiateur de la consommation choisi
    maj: '27 décembre 2026'
  };
  // Lien du portail client Stripe (Paramètres > Facturation > Portail client > lien de connexion), pour gérer ou résilier.
  const PORTAL = 'https://billing.stripe.com/p/login/14A14fgXP4ah72deFZb7y00';
  // Ce que chaque formule débloque. cities : nouvelles villes par mois (au total pour le gratuit) ; mails : envois directs par jour.
  const ACCESS = {
    free: { cities: 1, mails: 0 },
    mois: { cities: 5, mails: 5, mock: true, devis: true },
    trimestre: { cities: Infinity, mails: 20, mock: true, devis: true, invoice: true, chance: true },
    annee: { cities: Infinity, mails: 50, mock: true, devis: true, invoice: true, chance: true, csv: true }
  };
  const access = () => ACCESS[(proStatus() || {}).plan] || ACCESS.free;
  // Maquette offerte au plan gratuit : une seule, celle du commerce choisi (vr_gift), qui reste ouverte ensuite.
  const gift = () => { try { return JSON.parse(localStorage.getItem('vr_gift') || 'null'); } catch (e) { return null; } };
  const mockOpen = id => !!access().mock || (id != null && gift() === id);
  // Une ville déjà ouverte le reste ; seule une nouvelle ville est décomptée.
  function cityAllowed(id, seen, plan, now) {
    if (seen.some(c => c.id === id)) return true;
    const d = new Date(now || Date.now()), start = plan === ACCESS.free ? 0 : new Date(d.getFullYear(), d.getMonth(), 1).getTime();
    return seen.filter(c => c.ts >= start).length < plan.cities;
  }
  const FREE_LIMIT = 3; // fiches débloquées par ville avec le plan gratuit

  // Plan perso calculé à partir des réponses au questionnaire. Pures estimations, aucun revenu garanti.
  function planCalc(a) {
    const exp = { jamais: 0, unpeu: 1, souvent: 2 }[a.exp] || 0;
    const price = [390, 450, 550][exp];
    const ratio = [12, 9, 7][exp]; // commerces à contacter pour 1 oui (hypothèse prudente)
    const goal = Math.max(100, +a.goal || 500);
    const sales = Math.max(1, Math.ceil(goal / price));
    const cap = ({ '2-5': 8, '5-10': 18, '10-20': 35, '20+': 60 })[a.hours] || 12; // ~15 min par contact, visites comprises
    const perWeek = Math.max(5, Math.min(cap, Math.ceil(sales * ratio / 4)));
    const weeks = Math.max(1, Math.ceil(ratio / perWeek));
    return { price, ratio, goal, sales, perWeek, weeks, monthsToGoal: Math.max(1, Math.ceil(sales * ratio / (perWeek * 4))) };
  }

  // Adresse des fonctions de vérification Vercel, terminée par /api (ex. https://novazone.vercel.app/api). Vide = ancien mode, sans vérification.
  const API = 'https://novazone-pi.vercel.app/api';
  // Vérification des sites trouvés (api/sitecheck.js) : ouvre la page et contrôle qu'elle parle bien du commerce.
  const SITECHECK = 'https://novazone-pi.vercel.app/api/sitecheck';
  // Identifiant client Google (public) pour « Se connecter avec Google ». Vide = bouton caché.
  const GOOGLE_ID = '61112394781-ubnh7ve4866o46486665c8k4v0f8il0b.apps.googleusercontent.com';
  // Clé web publique du projet Firebase (comptes e-mail + mot de passe). Vide = formulaire masqué. À recopier dans api/_core.js.
  const FB_KEY = 'AIzaSyDNATFzq9RjSdVb3wFgz_QmV4NPgrXnu-c';
  // Photos publiques du commerce (api/photos.js), demandées par la maquette elle-même : le lien reste court.
  const PHOTOS_API = 'https://novazone-pi.vercel.app/api/photos';
  // Compteur de visites sans cookies (Vercel Web Analytics, à activer dans le tableau de bord). Les étapes sont comptées comme des pages
  // /etape/… : les événements personnalisés sont payants. Pas sur demo.html : les maquettes sont ouvertes par les commerçants.
  const counted = !!g.document && location.hostname === new URL(API).hostname && !/\/demo(\.html)?$/.test(location.pathname)
    && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
  const count = step => { if (counted) g.va('pageview', { path: '/etape/' + step }); };
  if (counted) {
    g.va = g.va || function () { (g.vaq = g.vaq || []).push(arguments); };
    g.va('beforeSend', e => Object.assign({}, e, { url: e.url.split(/[?#]/)[0] })); // jamais l'identifiant de paiement ni le commerce ouvert
    const s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.appendChild(s);
  }
  // shortcut: le blocage reste dans le navigateur ; un développeur peut le contourner. Seule parade : faire le scan côté serveur.
  function proStatus() {
    try {
      const p = JSON.parse(localStorage.getItem('vr_pro') || 'null');
      if (!p || !(p.until > Date.now())) return null;
      return (!API || localStorage.getItem('vr_key')) ? p : null;
    } catch (e) { return null; }
  }
  async function apiCall(path, body) {
    const r = await fetch(API.replace(/\/+$/, '') + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    return { ok: r.ok, status: r.status, d: await r.json().catch(() => ({})) };
  }
  function saveAccess(d) {
    if (d.active) localStorage.setItem('vr_pro', JSON.stringify({ plan: d.plan, until: d.until, cancel: !!d.cancel, checked: Date.now() }));
    else localStorage.removeItem('vr_pro');
  }
  // Après paiement : échange la session Stripe contre une clé d'accès.
  async function claimAccess(sessionId) {
    const r = await apiCall('/claim', { session_id: sessionId });
    if (r.ok && r.d.key) { localStorage.setItem('vr_key', r.d.key); saveAccess(r.d); }
    return r;
  }
  // Comptes e-mail + mot de passe : le mot de passe va directement à Firebase, jamais à notre serveur.
  async function fbCall(action, body) {
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:' + action + '?key=' + FB_KEY, { method: 'POST', headers: { 'content-type': 'application/json', 'X-Firebase-Locale': 'fr' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(String(d.error && d.error.message || 'ERREUR').split(' ')[0]);
    return d;
  }
  async function mailAccess(email, password, isNew) {
    const u = await fbCall(isNew ? 'signUp' : 'signInWithPassword', { email, password, returnSecureToken: true });
    localStorage.setItem('vr_gmail', u.email);
    const r = await apiCall('/account', { idToken: u.idToken }).catch(() => ({ ok: false, d: {} })); // le compte existe déjà : une panne ici ne bloque pas l'inscription
    if (r.ok && r.d.key) { localStorage.setItem('vr_key', r.d.key); saveAccess(r.d); }
    const sent = r.d.unverified || isNew ? await fbCall('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: u.idToken }).then(() => true, () => false) : false;
    return { active: !!r.d.active, unverified: !!r.d.unverified || isNew, sent };
  }
  const mailReset = email => fbCall('sendOobCode', { requestType: 'PASSWORD_RESET', email });
  // Connexion Google : le serveur retrouve l'abonnement payé avec la même adresse e-mail.
  async function googleAccess(credential) {
    const r = await apiCall('/google', { credential });
    if (r.ok && r.d.key) { localStorage.setItem('vr_key', r.d.key); saveAccess(r.d); }
    if (r.ok && r.d.email) localStorage.setItem('vr_gmail', r.d.email);
    return r;
  }
  // Revérifie l'abonnement auprès de Stripe (clé enregistrée, ou clé tapée sur un nouvel appareil).
  async function checkAccess(typedKey) {
    const key = (typedKey || localStorage.getItem('vr_key') || '').trim();
    if (!API || !key) return null;
    const r = await apiCall('/status', { key });
    if (r.ok) { localStorage.setItem('vr_key', key); saveAccess(r.d); }
    else if (r.status === 401 && !typedKey) { localStorage.removeItem('vr_key'); localStorage.removeItem('vr_pro'); }
    return r;
  }

  g.VR = { PLANS, FREE_LIMIT, ACCESS, access, gift, mockOpen, count, cityAllowed, LEGAL, PORTAL, API, SITECHECK, PHOTOS_API, claimAccess, checkAccess, googleAccess, GOOGLE_ID, FB_KEY, mailAccess, mailReset, planCalc, proStatus, PHOTOS, photoUrl, REVIEWS, REVIEW_NAMES, photoFromTags, shopOf, TRADES, tradeFromTags, encodeSite, demoUrl, decodeSite, parseOSMHours, telHref, save, esc, fillText, FR_DAYS,
    subLabel, featuresFromTags, FEATURES, hashStr, variantOf, paletteFor };
})(typeof window !== 'undefined' ? window : globalThis);

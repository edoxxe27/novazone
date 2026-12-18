/* VitrineRadar — métiers, correspondance OSM, encodage des maquettes.
   Partagé par index.html et demo.html. */
(function (g) {
  'use strict';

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

  /* ---------- base64url UTF-8 ---------- */
  function encodeSite(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeSite(str) {
    try {
      str = String(str || '').replace(/^#/, '').trim();
      if (!str) return null;
      let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const obj = JSON.parse(new TextDecoder().decode(bytes));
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
    for (let rule of s.split(';')) {
      rule = rule.trim();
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
      days.forEach(d => { res[d] = ranges.join(', '); });
      any = true;
    }
    if (!any) return null;
    return FR_DAYS.map((d, i) => ({ day: d, text: res[i] || 'Fermé' }));
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fillText(tpl, d) {
    return String(tpl || '').replace(/\{n\}/g, d.n || 'notre maison').replace(/\{c\}/g, d.c || 'votre quartier');
  }

  g.VR = { TRADES, tradeFromTags, encodeSite, decodeSite, parseOSMHours, esc, fillText, FR_DAYS };
})(typeof window !== 'undefined' ? window : globalThis);

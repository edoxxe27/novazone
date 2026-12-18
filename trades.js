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

  g.VR = { TRADES, tradeFromTags, encodeSite, decodeSite, parseOSMHours, esc, fillText, FR_DAYS,
    subLabel, featuresFromTags, FEATURES, hashStr, variantOf, paletteFor };
})(typeof window !== 'undefined' ? window : globalThis);

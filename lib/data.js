// ⚠️ Numéro WhatsApp qui reçoit les commandes (indicatif 225 + numéro, sans + ni espaces)
export const WHATSAPP_NUMBER = '2250788348997';
// Nom de l'application de livraison (corrige-le si besoin : Yango / Yang)
export const DELIVERY_APP = 'Yango';
// Lien Google Apps Script qui enregistre chaque commande dans ton Google Sheet.
// Colle ici l'adresse qui finit par /exec (laisse '' pour désactiver).
export const SHEET_URL = 'https://script.google.com/macros/s/AKfycbytw2zahrBNZmuk_yVl28RPsXDHR5EiQwhouRCLK88t7heaHLGljQrF_KwuoNzP-nI/exec';

// Stock en direct : lien CSV publié de ton Google Sheet (colonnes : id, nom, stock).
// Le site le lit dans le navigateur à chaque visite : modifie le chiffre dans le Sheet, rien à changer dans le code.
// Laisse '' pour désactiver l'affichage du stock.
export const STOCK_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSjYwcHWl44TsQ-ODmbWjrM1-MLpO1k0xIabv49sgo38uyDmPMtXwzpEbp7cL3FnGl2nj2QaGKNyssC/pub?gid=1486139167&single=true&output=csv';
// Au-dessous de ce seuil (inclus), le badge devient « Plus que X en stock »
export const LOW_STOCK_THRESHOLD = 5;

// Nom de marque utilisé PARTOUT (textes, messages WhatsApp, titres)
export const BRAND = 'AYD Cosmetics';

// ============================================================================
// 🔧 RÉGLAGES À PERSONNALISER (FAQ + réseaux sociaux)
// ============================================================================
// Délais de livraison affichés dans la FAQ (modifie-les selon la réalité)
export const FAQ_DELAY_ABIDJAN = '24 à 48 h';
export const FAQ_DELAY_COUNTRY = '2 à 4 jours';
// Facebook (seul réseau affiché dans le pied de page ; laisse '' pour le masquer)
export const FACEBOOK_URL = 'https://www.facebook.com/share/1AAvDoQQ9g/';

// ============================================================================
// 🔧 FENÊTRE D'APERÇU PRODUIT : MODE PRÉ-LANCEMENT
// true  = avant l'ouverture : « Me prévenir à l'ouverture » + « Réserver sur WhatsApp »
// false = après l'ouverture : « Ajouter au panier » + « Commander sur WhatsApp »
// (Sécurité : à la date d'ouverture, le site passe tout seul en mode commande,
//  même si tu oublies de changer cette ligne.)
// ============================================================================
export const IS_PRELAUNCH = true;

// ============================================================================
// 🛍️ PRODUITS : c'est ICI que tu modifies les textes, prix, volumes, bienfaits...
//  - category      : Cheveux / Peau / Corps (affiché sur la carte)
//  - tags          : filtres du site (Cheveux, Peau, Corps) : un produit peut en avoir plusieurs
//  - image         : chemin SANS extension (le site essaie .jpg, .jpeg, .png puis .webp)
//  - badge         : petite étiquette sur l'image (laisse '' pour ne rien afficher)
//  - volume        : contenance (laisse '' si tu n'es pas sûr : rien ne s'affiche)
//  - shortBenefit  : une ligne d'accroche sur la carte
//  - benefits      : 3 bienfaits clés  |  ingredients : ingrédients principaux  |  usage : conseils d'utilisation
// ⚠️ À VÉRIFIER avec les étiquettes de tes produits : volumes des huiles (60 ml), ingrédients et conseils d'utilisation.
// ⚠️ Lait Clairmen (id 13) et Gel douche Clairmen (id 14) : contenance « 250 ml » = valeur provisoire à corriger.
// ============================================================================
export const products = [
  {
    id: 1, needs: ['Pousse & Anti-casse', 'Hydratation'], name: "Huile d'amande douce", category: 'Cheveux', tags: ['Cheveux', 'Peau'], price: 1500,
    image: '/produits/1', badge: 'Huile naturelle', volume: '60 ml', emoji: '🌰',
    shortBenefit: 'Hydrate et assouplit cheveux, cuir chevelu et peau.',
    benefits: ['Hydrate le cuir chevelu et les longueurs', 'Adoucit et assouplit la peau', 'Aide à stimuler la repousse'],
    ingredients: "Huile végétale d'amande douce (Prunus amygdalus dulcis).",
    usage: "Masser quelques gouttes sur le cuir chevelu et les longueurs, ou sur la peau après la douche. Pour les cheveux, laisser poser puis shampouiner si besoin.",
  },
  {
    id: 2, needs: ['Pousse & Anti-casse'], name: 'Huile de fenugrec', category: 'Cheveux', tags: ['Cheveux', 'Corps'], price: 1500,
    image: '/produits/2', badge: 'Huile naturelle', volume: '60 ml', emoji: '🌿',
    shortBenefit: 'Pour des cheveux renforcés, nourris et mieux hydratés.',
    benefits: ['Aide à limiter la chute des cheveux', 'Favorise la croissance et renforce la fibre', 'Hydrate les cheveux et la peau'],
    ingredients: 'Huile végétale de fenugrec (Trigonella foenum-graecum).',
    usage: 'Masser le cuir chevelu avec quelques gouttes, laisser poser 30 minutes à 1 heure, puis shampouiner. À renouveler 1 à 2 fois par semaine.',
  },
  {
    id: 3, needs: ['Taches & Éclat'], name: 'Huile de nila bleu', category: 'Peau', tags: ['Peau', 'Cheveux'], price: 2500,
    image: '/produits/3', badge: 'Teint & taches', volume: '60 ml', emoji: '💙',
    shortBenefit: 'Aide à unifier le teint et à atténuer les taches.',
    benefits: ['Aide à unifier le teint', 'Contribue à atténuer les taches et les cicatrices', 'Nourrit aussi les cheveux'],
    ingredients: 'Huile végétale de nila (voir la liste complète sur l\'étiquette).',
    usage: 'Appliquer une petite quantité sur les zones concernées avec un massage léger, matin ou soir. Éviter le contour des yeux et tester sur une petite zone avant le premier usage.',
  },
  {
    id: 4, needs: ['Hydratation'], name: "Huile d'akpi", category: 'Corps', tags: ['Corps', 'Peau'], price: 2000,
    image: '/produits/4', badge: 'Huile naturelle', volume: '60 ml', emoji: '🌱',
    shortBenefit: 'Nourrit et assouplit la peau du corps, idéale en massage.',
    benefits: ['Aide à raffermir la peau', 'Nourrit et améliore la texture de la peau', 'Idéale pour le massage'],
    ingredients: "Huile végétale d'akpi (Ricinodendron heudelotii).",
    usage: 'Réchauffer quelques gouttes entre les mains et masser le corps après la douche, sur peau encore légèrement humide.',
  },
  {
    id: 5, needs: ['Pousse & Anti-casse'], name: 'Huile de chébé', category: 'Cheveux', tags: ['Cheveux'], price: 1500,
    image: '/produits/5', badge: 'Anti-casse', volume: '60 ml', emoji: '✨',
    shortBenefit: 'Pour des cheveux plus résistants et moins cassants.',
    benefits: ['Aide à limiter la casse', 'Favorise la longueur et la croissance', 'Aide à réparer les pointes fourchues'],
    ingredients: 'Huile végétale au chébé (Croton zambesicus).',
    usage: 'Appliquer sur les cheveux de la racine aux pointes, en insistant sur les longueurs. Laisser poser au moins 30 minutes puis laver.',
  },
  {
    id: 6, needs: ['Hydratation', 'Taches & Éclat'], name: "Huile d'argan", category: 'Cheveux', tags: ['Cheveux', 'Peau'], price: 1500,
    image: '/produits/6', badge: 'Huile naturelle', volume: '60 ml', emoji: '👑',
    shortBenefit: 'Hydratation profonde pour cheveux et peau.',
    benefits: ['Hydratation profonde', 'Nourrit la peau et apporte de l\'éclat', 'Renforce et adoucit les cheveux'],
    ingredients: "Huile végétale d'argan (Argania spinosa).",
    usage: 'Quelques gouttes sur les cheveux et les pointes, ou sur le visage et le corps. Une petite quantité suffit.',
  },
  {
    id: 7, needs: ['Pousse & Anti-casse'], name: 'Huile de ricin', category: 'Cheveux', tags: ['Cheveux'], price: 2000,
    image: '/produits/7', badge: 'Cils & sourcils', volume: '60 ml', emoji: '💧',
    shortBenefit: 'Nourrit cheveux, cils et sourcils.',
    benefits: ['Régénère et nourrit les cheveux', 'Aide à prévenir la chute', 'Favorise la pousse des cils et des sourcils'],
    ingredients: 'Huile de ricin (Ricinus communis).',
    usage: 'Cheveux : masser le cuir chevelu et laisser poser avant le shampoing. Cils et sourcils : appliquer une très fine couche le soir avec un coton-tige propre, en évitant les yeux.',
  },
  {
    id: 8, needs: ['Hydratation'], name: 'Huile de hachiche', category: 'Cheveux', tags: ['Cheveux'], price: 1500,
    image: '/produits/8', badge: 'Cheveux secs', volume: '60 ml', emoji: '🍃',
    shortBenefit: 'Nourrit les cheveux secs et apporte de la brillance.',
    benefits: ['Nourrit les cheveux secs', 'Aide à réduire les frisottis', 'Apporte brillance et souplesse'],
    ingredients: 'Huile végétale de hachiche (chanvre).',
    usage: 'Appliquer sur cheveux secs, des racines aux pointes, laisser poser 30 minutes puis shampouiner. Ou déposer quelques gouttes sur les longueurs pour discipliner les frisottis.',
  },
  {
    id: 9, needs: ['Taches & Éclat'], name: 'Huile de carotte', category: 'Peau', tags: ['Peau', 'Corps'], price: 2000,
    image: '/produits/9', badge: 'Éclat & vitalité', volume: '60 ml', emoji: '🥕',
    shortBenefit: 'Hydrate la peau et apporte un éclat naturel.',
    benefits: ['Hydrate la peau', 'Redonne de la vitalité et de l\'éclat', 'Accompagne la préparation au bronzage'],
    ingredients: 'Huile végétale de carotte (Daucus carota).',
    usage: 'Masser quelques gouttes sur le visage et le corps. Cette huile ne remplace pas une crème solaire.',
  },
  {
    id: 10, needs: ['Hydratation'], name: 'Vaseline Blueseal', category: 'Peau', tags: ['Peau', 'Cheveux'], price: 1200,
    image: '/produits/10', badge: 'Multi-usage', volume: '100 ml', emoji: '🧴',
    shortBenefit: 'Aide à réparer les peaux et lèvres sèches.',
    benefits: ['Aide à réparer les peaux et lèvres sèches', 'Forme un film protecteur contre le dessèchement', 'Contribue à l\'hydratation des cheveux'],
    ingredients: 'Gelée de pétrole pure (pétrolatum), triple purifiée.',
    usage: 'Appliquer une fine couche sur les zones sèches (lèvres, coudes, talons) ou une toute petite quantité sur les pointes des cheveux.',
  },
  {
    id: 11, needs: ['Taches & Éclat'], name: 'Gel douche Sivoderm abricot', category: 'Corps', tags: ['Corps', 'Peau'], price: 700,
    image: '/produits/11', badge: 'Exfoliant', volume: '250 ml', emoji: '🧴',
    shortBenefit: "Gel douche exfoliant au noyau d'abricot, visage et corps.",
    benefits: ['Nettoie et purifie la peau', "Exfolie en douceur grâce au noyau d'abricot", 'Laisse une peau douce et éclatante'],
    ingredients: "Noyau d'abricot (poudre exfoliante) dans une base lavante douce. Liste complète sur l'emballage.",
    usage: 'Appliquer sur peau mouillée, masser en mouvements circulaires (visage et corps), puis rincer abondamment. Éviter le contour des yeux.',
  },
  {
    id: 12, needs: [], name: 'Shampooing anti-pelliculaire Sivoderm', category: 'Cheveux', tags: ['Cheveux'], price: 1000,
    image: '/produits/12', badge: 'Anti-pelliculaire', volume: '250 ml', emoji: '🧴',
    shortBenefit: 'Nettoie en douceur et apporte brillance et souplesse.',
    benefits: ['Nettoie en douceur cheveux et cuir chevelu', 'Aide à lutter contre les pellicules', 'Apporte brillance et souplesse'],
    ingredients: "Base lavante douce, formule anti-pelliculaire. Liste complète sur l'emballage.",
    usage: 'Masser sur cheveux mouillés, laisser poser 1 à 2 minutes, puis rincer abondamment. Renouveler si besoin. Éviter le contact avec les yeux.',
  },
  {
    // ⚠️ Contenance provisoire : corrige "250 ml" selon l'étiquette du produit
    id: 13, needs: ['Taches & Éclat', 'Hydratation'], name: 'Lait Clairmen pour homme', category: 'Peau', tags: ['Peau', 'Corps'], price: 1500,
    image: '/produits/13', badge: 'Pour homme', volume: '250 ml', emoji: '🧴',
    shortBenefit: 'Hydrate et harmonise le teint des hommes.',
    benefits: ['Hydrate et protège la peau', 'Harmonise le teint et aide à atténuer les taches', 'Texture non grasse, absorption rapide'],
    ingredients: "Voir la liste complète sur l'emballage.",
    usage: "Appliquer sur peau propre et sèche, visage et corps, en massant jusqu'à absorption. Éviter le contour des yeux.",
  },
  {
    // ⚠️ Contenance provisoire : corrige "250 ml" selon l'étiquette du produit
    id: 14, needs: ['Taches & Éclat'], name: 'Gel douche Clairmen pour homme', category: 'Corps', tags: ['Peau', 'Corps'], price: 1000,
    image: '/produits/14', badge: 'Pour homme', volume: '250 ml', emoji: '🚿',
    shortBenefit: "Gel douche qui cible le teint terne et l'éclat de la peau.",
    benefits: ["Agit sur l'éclat de la peau des hommes", 'Cible le teint terne et les irrégularités', 'Hydrate intensément la peau'],
    ingredients: "Voir la liste complète sur l'emballage.",
    usage: 'Appliquer sur peau mouillée, faire mousser, masser puis rincer abondamment. Convient à une utilisation quotidienne.',
  },
  {
    id: 15, needs: ['Hydratation'], name: 'Daybyday Men 3 en 1', category: 'Corps', tags: ['Corps', 'Peau', 'Cheveux'], price: 1000,
    image: '/produits/15', badge: '3 en 1', volume: '500 ml', emoji: '🧼',
    shortBenefit: 'Corps, visage et cheveux en un seul geste.',
    benefits: ['Nettoie corps, visage et cheveux (3 en 1)', 'Fraîcheur instantanée, parfum tonifiant et masculin', 'Hydrate et protège la peau et les cheveux'],
    ingredients: "Formule 3 en 1 parfumée. Liste complète sur l'emballage.",
    usage: 'Appliquer sur la peau et les cheveux mouillés, faire mousser, puis rincer abondamment. Éviter le contact avec les yeux.',
  },
  {
    id: 16, needs: ['Hydratation'], name: 'Daybyday lait hydratant aloe vera', category: 'Peau', tags: ['Peau', 'Corps'], price: 700,
    image: '/produits/16', badge: 'Toute la famille', volume: '500 ml', emoji: '🌵',
    shortBenefit: "Lait léger à l'aloe vera pour les peaux sèches.",
    benefits: ['Assouplit, nourrit et apaise les peaux sèches', 'Texture non collante et non grasse, pénètre vite', 'Convient à toute la famille'],
    ingredients: "Aloe vera et glycérine. Liste complète sur l'emballage.",
    usage: "Appliquer sur le corps et le visage après la douche, en massant jusqu'à absorption. À utiliser matin et/ou soir.",
  },
  {
    id: 17, needs: ['Hydratation'], name: 'Daybyday lait hydratant amande douce', category: 'Peau', tags: ['Peau', 'Corps'], price: 700,
    image: '/produits/17', badge: 'Peaux sèches', volume: '500 ml', emoji: '🥛',
    shortBenefit: 'Nourrit, assouplit et apaise les tiraillements.',
    benefits: ['Nourrit et assouplit la peau', 'Apaise les tiraillements', 'Protège du dessèchement cutané'],
    ingredients: "Amande douce et glycérine. Liste complète sur l'emballage.",
    usage: "Appliquer sur le corps et le visage après la douche, en massant jusqu'à absorption. À utiliser matin et/ou soir.",
  },
];

export const paymentMethods = {
  orange: { name: 'Orange Money', number: '0788348997' },
  moov: { name: 'Moov Money', number: '0152105101' },
  wave: { name: 'Wave', number: '0152105101' },
};

// Paiement à la livraison (espèces) : mets false pour le désactiver
export const COD_ENABLED = true;

// Zones de livraison. fee = frais en FCFA (ex : fee: 1500).
// fee: null + feeRange: '3 000 à 5 000 F' = frais variables : le client voit la fourchette
// et les frais exacts sont confirmés sur WhatsApp (ils ne sont pas ajoutés au total).
export const deliveryZones = [
  { id: 'abobo', name: 'Abidjan - Abobo', fee: 2000 },
  { id: 'adjame', name: 'Abidjan - Adjamé', fee: 1500 },
  { id: 'anyama', name: 'Abidjan - Anyama', fee: 2500 },
  { id: 'attecoube', name: 'Abidjan - Attécoubé', fee: 1500 },
  { id: 'bingerville', name: 'Abidjan - Bingerville', fee: 2500 },
  { id: 'cocody', name: 'Abidjan - Cocody', fee: 2000 },
  { id: 'koumassi', name: 'Abidjan - Koumassi', fee: 2000 },
  { id: 'marcory', name: 'Abidjan - Marcory', fee: 2000 },
  { id: 'plateau', name: 'Abidjan - Plateau', fee: 1500 },
  { id: 'port-bouet', name: 'Abidjan - Port-Bouët', fee: 2500 },
  { id: 'songon', name: 'Abidjan - Songon', fee: 2500 },
  { id: 'treichville', name: 'Abidjan - Treichville', fee: 1500 },
  { id: 'yopougon', name: 'Abidjan - Yopougon', fee: 1500 },
  { id: 'autre', name: 'Autre ville (hors Abidjan)', fee: null, feeRange: '3 000 à 5 000 F' },
];

export const emptyInfo = { name: '', phone: '', zone: '', address: '', paymentMethod: 'orange', reference: '' };

// Filtres du site (chaque produit choisit les siens avec « tags »)
export const filters = ['Tous', 'Cheveux', 'Peau', 'Corps'];

// Packs : items = numéros des huiles incluses (voir la liste products), price = prix du pack en FCFA
// routine = conseil d'utilisation affiché dans la fenêtre du pack
export const packs = [
  {
    id: 'pack-1',
    schedule: [
      { when: "Matin", text: "Quelques gouttes de chébé sur les longueurs et les pointes pour limiter la casse." },
      { when: "Soir · 1 à 2 fois par semaine", text: "Massage du cuir chevelu et des bords au fenugrec, puis un peu de ricin sur les zones clairsemées. Laisser poser 30 minutes à 1 heure avant le shampoing." },
    ],
    name: 'Pack Pousse & Anti-Casse Ultime',
    category: 'Cheveux',
    items: [2, 5, 7],
    compo: 'Fenugrec + chébé + ricin',
    price: 4500,
    tagline: 'Le combo pour aider à limiter la casse, favoriser la repousse des bords et la longueur de vos cheveux crépus ou frisés.',
    routine: [
      'Massez le cuir chevelu et les bords avec quelques gouttes de fenugrec, 1 à 2 fois par semaine.',
      'Appliquez le chébé sur les longueurs et les pointes pour limiter la casse.',
      'Terminez avec un peu de ricin sur les zones clairsemées. Laissez poser 30 minutes à 1 heure avant le shampoing.',
    ],
  },
  {
    id: 'pack-2',
    schedule: [
      { when: "Matin", text: "Après la douche, quelques gouttes d'akpi réchauffées entre les mains et massées sur le corps, peau encore légèrement humide." },
      { when: "Soir", text: "Une petite quantité de nila bleu sur les zones à unifier, avec un massage léger (éviter le contour des yeux)." },
    ],
    name: 'Pack Teint Parfait & Éclat Corps',
    category: 'Peau',
    items: [3, 4],
    compo: 'Nila bleu + akpi',
    price: 4000,
    tagline: "L'alliance du nila bleu, pour aider à unifier le teint et atténuer les taches, et de l'akpi, pour nourrir et raffermir la peau du corps.",
    routine: [
      'Le soir, appliquez une petite quantité de nila bleu sur les zones à unifier (évitez le contour des yeux).',
      "Après la douche, réchauffez quelques gouttes d'akpi entre vos mains et massez le corps sur peau encore légèrement humide.",
      'Faites un test sur une petite zone avant la première utilisation.',
    ],
  },
  {
    id: 'pack-3',
    schedule: [
      { when: "Matin", text: "Argan sur les pointes des cheveux et le visage pour l'éclat, carotte sur le visage et le corps (ne remplace pas une crème solaire)." },
      { when: "Soir", text: "Amande douce massée sur le cuir chevelu et les longueurs, ou sur la peau après la douche." },
    ],
    name: 'Pack 100% Hydratation & Douceur',
    category: 'Cheveux & Peau',
    items: [1, 6, 9],
    compo: 'Amande douce + argan + carotte',
    price: 4000,
    tagline: "Le kit complet pour hydrater le cuir chevelu, apporter de l'éclat au visage et garder une peau pleine de vitalité au quotidien.",
    routine: [
      "Amande douce : massez quelques gouttes sur le cuir chevelu et les longueurs, ou sur la peau après la douche.",
      "Argan : une petite quantité sur les pointes des cheveux et sur le visage pour apporter de l'éclat.",
      "Carotte : quelques gouttes sur le visage et le corps pour la vitalité de la peau (ne remplace pas une crème solaire).",
    ],
  },
];

// Texte d'une ligne du panier : les packs affichent leur composition, les produits leur contenance
export const itemLabel = (i) => {
  const extra = i.detail || i.volume;
  return extra ? `${i.name} (${extra})` : i.name;
};

// On ne garde dans le panier que l'essentiel du produit
export const toCartItem = (p) => ({ id: p.id, name: p.name, price: p.price, volume: p.volume || '', detail: p.detail || '' });

// Enlève les accents et met en minuscules (pour que "ricin" trouve "Ricin", "argan" trouve "Argan"...)
export const normalize = (text) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const formatPrice = (n) => `${n.toLocaleString('fr-FR')} F`.replace(/[\u202f\u00a0]/g, ' ');

// Avant l'ouverture, les commandes sont bloquées pour les visiteurs.
// Pour tester toi-même : ajoute ?test=ayd2026 à l'adresse du site (change ce code si tu veux).
export const PREVIEW_CODE = 'ayd2026';

// Date d'ouverture : 15 décembre 2026 à 00h00 (Abidjan = heure GMT). Mois : 0 = janvier ... 11 = décembre
export const LAUNCH_DATE = Date.UTC(2026, 11, 15, 0, 0, 0);
export const LAUNCH_LABEL = '15 décembre';

// Tarifs de livraison affichés dans la FAQ (calculés à partir de deliveryZones ci-dessus)
export const abidjanFees = deliveryZones.filter((z) => typeof z.fee === 'number').map((z) => z.fee);
export const FEE_MIN = Math.min(...abidjanFees);
export const FEE_MAX = Math.max(...abidjanFees);
export const countryZone = deliveryZones.find((z) => z.fee === null);

export const faqItems = [
  {
    q: "Quels sont les délais et tarifs de livraison à Abidjan et à l'intérieur du pays ?",
    a: `À Abidjan, la livraison se fait en ${FAQ_DELAY_ABIDJAN} via ${DELIVERY_APP}, pour ${formatPrice(FEE_MIN)} à ${formatPrice(FEE_MAX)} selon votre commune (le tarif exact s'affiche au moment de la commande). À l'intérieur du pays, comptez ${FAQ_DELAY_COUNTRY} et des frais de ${countryZone && countryZone.feeRange ? countryZone.feeRange : 'livraison à confirmer'}, confirmés avec vous sur WhatsApp avant l'envoi.`,
  },
  {
    q: 'Quels moyens de paiement acceptez-vous ?',
    a: "Vous pouvez payer par Wave, Orange Money ou Moov Money, ou en espèces à la livraison. Pour le Mobile Money, il suffit de nous envoyer la référence de la transaction (ou une capture d'écran) sur WhatsApp. Pour les espèces, vous réglez directement au livreur à la réception.",
  },
  {
    q: 'Vos huiles sont-elles 100 % naturelles et adaptées à tous types de cheveux et de peaux ?',
    a: "Nos huiles sont des huiles végétales et la liste des ingrédients figure sur chaque fiche produit et sur l'étiquette. Elles conviennent à la plupart des types de cheveux et de peaux, mais chaque peau est différente : faites toujours un test sur une petite zone avant la première utilisation. En cas de doute (peau sensible, allergie), écrivez-nous sur WhatsApp, nous vous conseillons.",
  },
  {
    q: `Comment fonctionne la pré-réservation avant l'ouverture du ${LAUNCH_LABEL} ?`,
    a: `Parcourez nos soins, ouvrez la fiche du produit ou du pack qui vous intéresse et cliquez sur « Réserver sur WhatsApp » : votre message est déjà rédigé, il ne reste qu'à l'envoyer. Vous pouvez aussi laisser votre numéro dans le compte à rebours pour être prévenu(e) dès l'ouverture, avec un accès prioritaire. Le ${LAUNCH_LABEL}, nous confirmons votre réservation et finalisons paiement et livraison avec vous.`,
  },
];


// Produits mis en avant sur l'accueil (ids de la liste products)
export const featuredProductIds = [7, 3, 2, 5, 1, 9];

// Mode des fenêtres produit/pack : 'prelaunch' avant l'ouverture, sinon 'whatsapp'
// (le panier / checkout sera reconnecté dans une étape suivante)
export const getShopMode = () =>
  IS_PRELAUNCH && Date.now() < LAUNCH_DATE ? 'prelaunch' : 'whatsapp';

// ---------- Catalogue : filtres et calculs partagés par Accueil, /produits et /packs ----------
export const categoryFilters = ['Tous', 'Cheveux', 'Peau', 'Corps'];
export const needFilters = ['Pousse & Anti-casse', 'Taches & Éclat', 'Hydratation'];

// Soins inclus, valeur totale, prix promo et économie d'un pack
export const getPackPricing = (pack) => {
  const included = pack.items.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const value = included.reduce((sum, p) => sum + p.price, 0);
  return { included, value, price: pack.price, saving: Math.max(0, value - pack.price) };
};
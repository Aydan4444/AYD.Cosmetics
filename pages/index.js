import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import Head from 'next/head';
import Script from 'next/script';
import { ShoppingCart, X, Leaf, Truck, Smartphone, MessageCircle, Search } from 'lucide-react';
import { MotionStyles, useMotion } from '../components/motion';

// ⚠️ Numéro WhatsApp qui reçoit les commandes (indicatif 225 + numéro, sans + ni espaces)
const WHATSAPP_NUMBER = '2250788348997';
// Nom de l'application de livraison (corrige-le si besoin : Yango / Yang)
const DELIVERY_APP = 'Yango';
// Lien Google Apps Script qui enregistre chaque commande dans ton Google Sheet.
// Colle ici l'adresse qui finit par /exec (laisse '' pour désactiver).
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbytw2zahrBNZmuk_yVl28RPsXDHR5EiQwhouRCLK88t7heaHLGljQrF_KwuoNzP-nI/exec';

// Nom de marque utilisé PARTOUT (textes, messages WhatsApp, titres)
const BRAND = 'AYD Cosmetics';

// ============================================================================
// 🔧 RÉGLAGES À PERSONNALISER (FAQ + réseaux sociaux)
// ============================================================================
// Délais de livraison affichés dans la FAQ (modifie-les selon la réalité)
const FAQ_DELAY_ABIDJAN = '24 à 48 h';
const FAQ_DELAY_COUNTRY = '2 à 4 jours';
// Réseaux sociaux du pied de page (laisse '' pour masquer une icône)
const INSTAGRAM_URL = 'https://www.instagram.com/';
const TIKTOK_URL = 'https://www.tiktok.com/';

// ============================================================================
// 🔧 FENÊTRE D'APERÇU PRODUIT : MODE PRÉ-LANCEMENT
// true  = avant l'ouverture : « Me prévenir à l'ouverture » + « Réserver sur WhatsApp »
// false = après l'ouverture : « Ajouter au panier » + « Commander sur WhatsApp »
// (Sécurité : à la date d'ouverture, le site passe tout seul en mode commande,
//  même si tu oublies de changer cette ligne.)
// ============================================================================
const IS_PRELAUNCH = true;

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
const products = [
  {
    id: 1, name: "Huile d'amande douce", category: 'Cheveux', tags: ['Cheveux', 'Peau'], price: 1500,
    image: '/produits/1', badge: 'Huile naturelle', volume: '60 ml', emoji: '🌰',
    shortBenefit: 'Hydrate et assouplit cheveux, cuir chevelu et peau.',
    benefits: ['Hydrate le cuir chevelu et les longueurs', 'Adoucit et assouplit la peau', 'Aide à stimuler la repousse'],
    ingredients: "Huile végétale d'amande douce (Prunus amygdalus dulcis).",
    usage: "Masser quelques gouttes sur le cuir chevelu et les longueurs, ou sur la peau après la douche. Pour les cheveux, laisser poser puis shampouiner si besoin.",
  },
  {
    id: 2, name: 'Huile de fenugrec', category: 'Cheveux', tags: ['Cheveux', 'Corps'], price: 1500,
    image: '/produits/2', badge: 'Huile naturelle', volume: '60 ml', emoji: '🌿',
    shortBenefit: 'Pour des cheveux renforcés, nourris et mieux hydratés.',
    benefits: ['Aide à limiter la chute des cheveux', 'Favorise la croissance et renforce la fibre', 'Hydrate les cheveux et la peau'],
    ingredients: 'Huile végétale de fenugrec (Trigonella foenum-graecum).',
    usage: 'Masser le cuir chevelu avec quelques gouttes, laisser poser 30 minutes à 1 heure, puis shampouiner. À renouveler 1 à 2 fois par semaine.',
  },
  {
    id: 3, name: 'Huile de nila bleu', category: 'Peau', tags: ['Peau', 'Cheveux'], price: 2500,
    image: '/produits/3', badge: 'Teint & taches', volume: '60 ml', emoji: '💙',
    shortBenefit: 'Aide à unifier le teint et à atténuer les taches.',
    benefits: ['Aide à unifier le teint', 'Contribue à atténuer les taches et les cicatrices', 'Nourrit aussi les cheveux'],
    ingredients: 'Huile végétale de nila (voir la liste complète sur l\'étiquette).',
    usage: 'Appliquer une petite quantité sur les zones concernées avec un massage léger, matin ou soir. Éviter le contour des yeux et tester sur une petite zone avant le premier usage.',
  },
  {
    id: 4, name: "Huile d'akpi", category: 'Corps', tags: ['Corps', 'Peau'], price: 2000,
    image: '/produits/4', badge: 'Huile naturelle', volume: '60 ml', emoji: '🌱',
    shortBenefit: 'Nourrit et assouplit la peau du corps, idéale en massage.',
    benefits: ['Aide à raffermir la peau', 'Nourrit et améliore la texture de la peau', 'Idéale pour le massage'],
    ingredients: "Huile végétale d'akpi (Ricinodendron heudelotii).",
    usage: 'Réchauffer quelques gouttes entre les mains et masser le corps après la douche, sur peau encore légèrement humide.',
  },
  {
    id: 5, name: 'Huile de chébé', category: 'Cheveux', tags: ['Cheveux'], price: 1500,
    image: '/produits/5', badge: 'Anti-casse', volume: '60 ml', emoji: '✨',
    shortBenefit: 'Pour des cheveux plus résistants et moins cassants.',
    benefits: ['Aide à limiter la casse', 'Favorise la longueur et la croissance', 'Aide à réparer les pointes fourchues'],
    ingredients: 'Huile végétale au chébé (Croton zambesicus).',
    usage: 'Appliquer sur les cheveux de la racine aux pointes, en insistant sur les longueurs. Laisser poser au moins 30 minutes puis laver.',
  },
  {
    id: 6, name: "Huile d'argan", category: 'Cheveux', tags: ['Cheveux', 'Peau'], price: 1500,
    image: '/produits/6', badge: 'Huile naturelle', volume: '60 ml', emoji: '👑',
    shortBenefit: 'Hydratation profonde pour cheveux et peau.',
    benefits: ['Hydratation profonde', 'Nourrit la peau et apporte de l\'éclat', 'Renforce et adoucit les cheveux'],
    ingredients: "Huile végétale d'argan (Argania spinosa).",
    usage: 'Quelques gouttes sur les cheveux et les pointes, ou sur le visage et le corps. Une petite quantité suffit.',
  },
  {
    id: 7, name: 'Huile de ricin', category: 'Cheveux', tags: ['Cheveux'], price: 2000,
    image: '/produits/7', badge: 'Cils & sourcils', volume: '60 ml', emoji: '💧',
    shortBenefit: 'Nourrit cheveux, cils et sourcils.',
    benefits: ['Régénère et nourrit les cheveux', 'Aide à prévenir la chute', 'Favorise la pousse des cils et des sourcils'],
    ingredients: 'Huile de ricin (Ricinus communis).',
    usage: 'Cheveux : masser le cuir chevelu et laisser poser avant le shampoing. Cils et sourcils : appliquer une très fine couche le soir avec un coton-tige propre, en évitant les yeux.',
  },
  {
    id: 8, name: 'Huile de hachiche', category: 'Cheveux', tags: ['Cheveux'], price: 1500,
    image: '/produits/8', badge: 'Cheveux secs', volume: '60 ml', emoji: '🍃',
    shortBenefit: 'Nourrit les cheveux secs et apporte de la brillance.',
    benefits: ['Nourrit les cheveux secs', 'Aide à réduire les frisottis', 'Apporte brillance et souplesse'],
    ingredients: 'Huile végétale de hachiche (chanvre).',
    usage: 'Appliquer sur cheveux secs, des racines aux pointes, laisser poser 30 minutes puis shampouiner. Ou déposer quelques gouttes sur les longueurs pour discipliner les frisottis.',
  },
  {
    id: 9, name: 'Huile de carotte', category: 'Peau', tags: ['Peau', 'Corps'], price: 2000,
    image: '/produits/9', badge: 'Éclat & vitalité', volume: '60 ml', emoji: '🥕',
    shortBenefit: 'Hydrate la peau et apporte un éclat naturel.',
    benefits: ['Hydrate la peau', 'Redonne de la vitalité et de l\'éclat', 'Accompagne la préparation au bronzage'],
    ingredients: 'Huile végétale de carotte (Daucus carota).',
    usage: 'Masser quelques gouttes sur le visage et le corps. Cette huile ne remplace pas une crème solaire.',
  },
  {
    id: 10, name: 'Vaseline Blueseal', category: 'Peau', tags: ['Peau', 'Cheveux'], price: 1200,
    image: '/produits/10', badge: 'Multi-usage', volume: '100 ml', emoji: '🧴',
    shortBenefit: 'Aide à réparer les peaux et lèvres sèches.',
    benefits: ['Aide à réparer les peaux et lèvres sèches', 'Forme un film protecteur contre le dessèchement', 'Contribue à l\'hydratation des cheveux'],
    ingredients: 'Gelée de pétrole pure (pétrolatum), triple purifiée.',
    usage: 'Appliquer une fine couche sur les zones sèches (lèvres, coudes, talons) ou une toute petite quantité sur les pointes des cheveux.',
  },
  {
    id: 11, name: 'Gel douche Sivoderm abricot', category: 'Corps', tags: ['Corps', 'Peau'], price: 700,
    image: '/produits/11', badge: 'Exfoliant', volume: '250 ml', emoji: '🧴',
    shortBenefit: "Gel douche exfoliant au noyau d'abricot, visage et corps.",
    benefits: ['Nettoie et purifie la peau', "Exfolie en douceur grâce au noyau d'abricot", 'Laisse une peau douce et éclatante'],
    ingredients: "Noyau d'abricot (poudre exfoliante) dans une base lavante douce. Liste complète sur l'emballage.",
    usage: 'Appliquer sur peau mouillée, masser en mouvements circulaires (visage et corps), puis rincer abondamment. Éviter le contour des yeux.',
  },
  {
    id: 12, name: 'Shampooing anti-pelliculaire Sivoderm', category: 'Cheveux', tags: ['Cheveux'], price: 1000,
    image: '/produits/12', badge: 'Anti-pelliculaire', volume: '250 ml', emoji: '🧴',
    shortBenefit: 'Nettoie en douceur et apporte brillance et souplesse.',
    benefits: ['Nettoie en douceur cheveux et cuir chevelu', 'Aide à lutter contre les pellicules', 'Apporte brillance et souplesse'],
    ingredients: "Base lavante douce, formule anti-pelliculaire. Liste complète sur l'emballage.",
    usage: 'Masser sur cheveux mouillés, laisser poser 1 à 2 minutes, puis rincer abondamment. Renouveler si besoin. Éviter le contact avec les yeux.',
  },
  {
    // ⚠️ Contenance provisoire : corrige "250 ml" selon l'étiquette du produit
    id: 13, name: 'Lait Clairmen pour homme', category: 'Peau', tags: ['Peau', 'Corps'], price: 1500,
    image: '/produits/13', badge: 'Pour homme', volume: '250 ml', emoji: '🧴',
    shortBenefit: 'Hydrate et harmonise le teint des hommes.',
    benefits: ['Hydrate et protège la peau', 'Harmonise le teint et aide à atténuer les taches', 'Texture non grasse, absorption rapide'],
    ingredients: "Voir la liste complète sur l'emballage.",
    usage: "Appliquer sur peau propre et sèche, visage et corps, en massant jusqu'à absorption. Éviter le contour des yeux.",
  },
  {
    // ⚠️ Contenance provisoire : corrige "250 ml" selon l'étiquette du produit
    id: 14, name: 'Gel douche Clairmen pour homme', category: 'Corps', tags: ['Peau', 'Corps'], price: 1000,
    image: '/produits/14', badge: 'Pour homme', volume: '250 ml', emoji: '🚿',
    shortBenefit: "Gel douche qui cible le teint terne et l'éclat de la peau.",
    benefits: ["Agit sur l'éclat de la peau des hommes", 'Cible le teint terne et les irrégularités', 'Hydrate intensément la peau'],
    ingredients: "Voir la liste complète sur l'emballage.",
    usage: 'Appliquer sur peau mouillée, faire mousser, masser puis rincer abondamment. Convient à une utilisation quotidienne.',
  },
  {
    id: 15, name: 'Daybyday Men 3 en 1', category: 'Corps', tags: ['Corps', 'Peau', 'Cheveux'], price: 1000,
    image: '/produits/15', badge: '3 en 1', volume: '500 ml', emoji: '🧼',
    shortBenefit: 'Corps, visage et cheveux en un seul geste.',
    benefits: ['Nettoie corps, visage et cheveux (3 en 1)', 'Fraîcheur instantanée, parfum tonifiant et masculin', 'Hydrate et protège la peau et les cheveux'],
    ingredients: "Formule 3 en 1 parfumée. Liste complète sur l'emballage.",
    usage: 'Appliquer sur la peau et les cheveux mouillés, faire mousser, puis rincer abondamment. Éviter le contact avec les yeux.',
  },
  {
    id: 16, name: 'Daybyday lait hydratant aloe vera', category: 'Peau', tags: ['Peau', 'Corps'], price: 700,
    image: '/produits/16', badge: 'Toute la famille', volume: '500 ml', emoji: '🌵',
    shortBenefit: "Lait léger à l'aloe vera pour les peaux sèches.",
    benefits: ['Assouplit, nourrit et apaise les peaux sèches', 'Texture non collante et non grasse, pénètre vite', 'Convient à toute la famille'],
    ingredients: "Aloe vera et glycérine. Liste complète sur l'emballage.",
    usage: "Appliquer sur le corps et le visage après la douche, en massant jusqu'à absorption. À utiliser matin et/ou soir.",
  },
  {
    id: 17, name: 'Daybyday lait hydratant amande douce', category: 'Peau', tags: ['Peau', 'Corps'], price: 700,
    image: '/produits/17', badge: 'Peaux sèches', volume: '500 ml', emoji: '🥛',
    shortBenefit: 'Nourrit, assouplit et apaise les tiraillements.',
    benefits: ['Nourrit et assouplit la peau', 'Apaise les tiraillements', 'Protège du dessèchement cutané'],
    ingredients: "Amande douce et glycérine. Liste complète sur l'emballage.",
    usage: "Appliquer sur le corps et le visage après la douche, en massant jusqu'à absorption. À utiliser matin et/ou soir.",
  },
];

const paymentMethods = {
  orange: { name: 'Orange Money', number: '0788348997' },
  moov: { name: 'Moov Money', number: '0152105101' },
  wave: { name: 'Wave', number: '0152105101' },
};

// Paiement à la livraison (espèces) : mets false pour le désactiver
const COD_ENABLED = true;

// Zones de livraison. fee = frais en FCFA (ex : fee: 1500).
// fee: null + feeRange: '3 000 à 5 000 F' = frais variables : le client voit la fourchette
// et les frais exacts sont confirmés sur WhatsApp (ils ne sont pas ajoutés au total).
const deliveryZones = [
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

const emptyInfo = { name: '', phone: '', zone: '', address: '', paymentMethod: 'orange', reference: '' };

// Filtres du site (chaque produit choisit les siens avec « tags »)
const filters = ['Tous', 'Cheveux', 'Peau', 'Corps'];

// Packs : items = numéros des huiles incluses (voir la liste products), price = prix du pack en FCFA
// routine = conseil d'utilisation affiché dans la fenêtre du pack
const packs = [
  {
    id: 'pack-1',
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
const itemLabel = (i) => {
  const extra = i.detail || i.volume;
  return extra ? `${i.name} (${extra})` : i.name;
};

// On ne garde dans le panier que l'essentiel du produit
const toCartItem = (p) => ({ id: p.id, name: p.name, price: p.price, volume: p.volume || '', detail: p.detail || '' });

// Enlève les accents et met en minuscules (pour que "ricin" trouve "Ricin", "argan" trouve "Argan"...)
const normalize = (text) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const formatPrice = (n) => `${n.toLocaleString('fr-FR')} F`.replace(/[\u202f\u00a0]/g, ' ');

// Avant l'ouverture, les commandes sont bloquées pour les visiteurs.
// Pour tester toi-même : ajoute ?test=ayd2026 à l'adresse du site (change ce code si tu veux).
const PREVIEW_CODE = 'ayd2026';

// Date d'ouverture : 15 décembre 2026 à 00h00 (Abidjan = heure GMT). Mois : 0 = janvier ... 11 = décembre
const LAUNCH_DATE = Date.UTC(2026, 11, 15, 0, 0, 0);
const LAUNCH_LABEL = '15 décembre';

// Tarifs de livraison affichés dans la FAQ (calculés à partir de deliveryZones ci-dessus)
const abidjanFees = deliveryZones.filter((z) => typeof z.fee === 'number').map((z) => z.fee);
const FEE_MIN = Math.min(...abidjanFees);
const FEE_MAX = Math.max(...abidjanFees);
const countryZone = deliveryZones.find((z) => z.fee === null);

const faqItems = [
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

const css = `
  :root {
    --violet: #7c3aed;
    --violet-dark: #5b21b6;
    --night: #1a0f2e;
    --lilac: #f5effe;
    --gold: #d4af37;
    --text: #2b2140;
    /* Fond violet foncé des photos produits : ajuste cette valeur si besoin (pipette sur une photo) */
    --photo-bg: #1f0f3d;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: #faf8ff;
    color: var(--text);
  }
  h1, h2, h3, .serif { font-family: 'Playfair Display', Georgia, serif; }

  /* Lenis (défilement fluide) : réglages recommandés */
  html.lenis, html.lenis body { height: auto; }
  .lenis.lenis-smooth { scroll-behavior: auto !important; }
  .lenis.lenis-smooth [data-lenis-prevent] { overscroll-behavior: contain; }
  .lenis.lenis-stopped { overflow: hidden; }

  /* Les ancres ne passent pas sous l'en-tête fixe */
  #top, #packs, #produits, #commander, #ouverture, #faq { scroll-margin-top: 76px; }

  @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
  @keyframes pop { 0% { transform: scale(1); } 50% { transform: scale(1.3); } 100% { transform: scale(1); } }

  /* ---------- En-tête fixe (fond opaque : rien ne transparaît dessous) ---------- */
  .header {
    position: sticky; top: 0; z-index: 50;
    background: rgba(26, 15, 46, 0.98);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(212, 175, 55, 0.25);
  }
  .header-inner { max-width: 1200px; margin: 0 auto; padding: 0.9rem 1rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
  .logo { display: flex; align-items: center; gap: 0.9rem; text-decoration: none; min-width: 0; }
  .logo-img { height: 56px; width: auto; display: block; }
  .logo-name { font-size: 1.5rem; font-weight: 700; color: white; letter-spacing: 0.02em; }
  .logo-name span { color: var(--gold); }
  .logo-sub { font-size: 0.65rem; color: #c9a8e0; letter-spacing: 0.18em; text-transform: uppercase; }

  .nav { display: flex; align-items: center; gap: 1.6rem; margin-left: auto; }
  .nav a { position: relative; color: #e9d8fd; text-decoration: none; font-weight: 600; font-size: 0.95rem; padding: 0.4rem 0.1rem; transition: color 0.2s; }
  .nav a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--gold); transform: scaleX(0); transform-origin: left; transition: transform 0.25s ease; }
  .nav a:hover { color: var(--gold); }
  .nav a:hover::after { transform: scaleX(1); }

  .cart-btn { position: relative; background: none; border: none; color: white; cursor: pointer; padding: 0.5rem; flex-shrink: 0; }
  .cart-badge {
    position: absolute; top: 0; right: 0; background: var(--gold); color: var(--night);
    font-size: 0.7rem; font-weight: 700; border-radius: 50%; width: 20px; height: 20px;
    display: flex; align-items: center; justify-content: center; animation: pop 0.3s ease;
  }

  /* ---------- Hero : visible immédiatement, plus léger (le logo est déjà dans l'en-tête) ---------- */
  .hero {
    position: relative; overflow: hidden; color: white; text-align: center;
    padding: 4rem 1.25rem 6rem;
    background: radial-gradient(circle at 20% 20%, #7c3aed 0%, transparent 45%),
                radial-gradient(circle at 85% 80%, #a855f7 0%, transparent 40%),
                linear-gradient(135deg, #1a0f2e 0%, #3b1a78 100%);
  }
  .hero-orbs { position: absolute; inset: 0; pointer-events: none; }
  .hero-orb { position: absolute; border-radius: 50%; background: rgba(212, 175, 55, 0.12); animation: float 7s ease-in-out infinite; }
  .hero-orb.o1 { width: 220px; height: 220px; top: -60px; right: 8%; }
  .hero-orb.o2 { width: 140px; height: 140px; bottom: -40px; left: 6%; animation-delay: 1.5s; }
  .hero-inner { position: relative; z-index: 1; max-width: 780px; margin: 0 auto; opacity: 1; }
  .eyebrow { display: inline-block; font-size: 0.75rem; letter-spacing: 0.25em; text-transform: uppercase; color: var(--gold); border: 1px solid rgba(212,175,55,0.5); padding: 0.4rem 1rem; border-radius: 999px; margin-bottom: 1.5rem; opacity: 1; }
  .hero h2 { font-size: clamp(2rem, 6vw, 3.5rem); line-height: 1.15; margin-bottom: 1.25rem; opacity: 1; }
  .hero h2 em { color: var(--gold); font-style: italic; }
  .hero p { font-size: clamp(1rem, 2.5vw, 1.2rem); color: #e9d8fd; margin-bottom: 2rem; line-height: 1.6; opacity: 1; }

  .btn { display: inline-block; padding: 0.85rem 1.8rem; border-radius: 999px; font-weight: 600; font-size: 1rem; border: none; cursor: pointer; text-decoration: none; transition: transform 0.2s, box-shadow 0.2s, background 0.2s; }
  .btn:hover { transform: translateY(-2px); }
  .btn-gold { background: var(--gold); color: var(--night); box-shadow: 0 8px 24px rgba(212,175,55,0.35); }
  .btn-gold:hover { box-shadow: 0 12px 28px rgba(212,175,55,0.5); }
  .btn-violet { background: var(--violet); color: white; }
  .btn:disabled { background: #d9cfe9; color: #6b5a8a; cursor: not-allowed; box-shadow: none; transform: none; }
  .btn-violet:hover { background: var(--violet-dark); }
  .btn-outline { background: white; color: var(--violet); border: 2px solid var(--violet); }

  /* ---------- Cartes de réassurance : toujours visibles dès le chargement, même hauteur ---------- */
  .trust { max-width: 1000px; margin: -2.5rem auto 0; padding: 0 1rem; position: relative; z-index: 2; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; align-items: stretch; opacity: 1 !important; transform: none !important; visibility: visible !important; }
  .trust-item { background: white; border-radius: 1rem; padding: 1.1rem 1.25rem; min-height: 96px; height: 100%; display: flex; align-items: center; gap: 0.9rem; box-shadow: 0 10px 30px rgba(59, 26, 120, 0.12); opacity: 1 !important; transform: none !important; visibility: visible !important; }
  .trust-icon { width: 44px; height: 44px; border-radius: 50%; background: var(--lilac); color: var(--violet); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .trust-item strong { display: block; font-size: 0.95rem; line-height: 1.3; }
  .trust-item span { font-size: 0.8rem; color: #6b6080; }

  .section { max-width: 1200px; margin: 0 auto; padding: 4rem 1rem 1rem; }
  .section-title { text-align: center; margin-bottom: 2.5rem; }
  .section-title h3 { font-size: clamp(1.7rem, 4vw, 2.4rem); color: var(--night); }
  .section-title p { color: #6b6080; margin-top: 0.5rem; }
  .divider { width: 60px; height: 3px; background: var(--gold); margin: 0.9rem auto 0; border-radius: 3px; }

  /* ---------- Cartes produits ---------- */
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.5rem; }
  .card { background: white; border-radius: 1.25rem; overflow: hidden; box-shadow: 0 4px 16px rgba(59,26,120,0.08); transition: transform 0.3s, box-shadow 0.3s; display: flex; flex-direction: column; }
  .card:hover { transform: translateY(-6px); box-shadow: 0 18px 40px rgba(59,26,120,0.18); }
  /* Image entière (jamais coupée). Le fond reprend le violet foncé des photos : plus de bandes claires sur les côtés */
  .card-visual { position: relative; cursor: pointer; height: 220px; padding: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; font-size: 3.5rem; background: var(--photo-bg); }
  .card-visual img { width: 100%; height: 100%; object-fit: contain; display: block; transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1); }
  .card:hover .card-visual img { transform: scale(1.06); }
  .card-visual:focus-visible, .card-title:focus-visible, .card-link:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }
  .card-badge { position: absolute; top: 12px; left: 12px; background: var(--gold); color: var(--night); font-size: 0.68rem; font-weight: 700; letter-spacing: 0.02em; padding: 0.28rem 0.65rem; border-radius: 999px; box-shadow: 0 3px 10px rgba(212,175,55,0.4); }
  /* Indice visuel au survol : « Aperçu rapide » */
  .card-peek { position: absolute; left: 50%; bottom: 14px; transform: translate(-50%, 8px); background: rgba(26, 15, 46, 0.88); color: #fff; font-size: 0.78rem; font-weight: 600; padding: 0.4rem 0.9rem; border-radius: 999px; opacity: 0; transition: opacity 0.25s ease, transform 0.25s ease; pointer-events: none; white-space: nowrap; border: 1px solid rgba(212,175,55,0.4); }
  .card:hover .card-peek, .card-visual:focus-visible .card-peek { opacity: 1; transform: translate(-50%, 0); }
  .card-body { padding: 1.1rem 1.25rem 1.25rem; display: flex; flex-direction: column; flex: 1; }
  .tag { align-self: flex-start; font-size: 0.7rem; font-weight: 600; letter-spacing: 0.05em; color: var(--violet); background: var(--lilac); padding: 0.25rem 0.7rem; border-radius: 999px; margin-bottom: 0.7rem; }
  .card h4 { font-family: 'Playfair Display', Georgia, serif; font-size: 1.2rem; line-height: 1.3; color: var(--night); margin-bottom: 0.4rem; }
  .card-title { cursor: pointer; transition: color 0.2s; }
  .card-title:hover { color: var(--violet); text-decoration: underline; text-decoration-color: var(--gold); text-underline-offset: 4px; }
  .card-volume { font-size: 0.78rem; font-weight: 600; color: #8b7fa3; margin-bottom: 0.4rem; }
  .card-short { font-size: 0.9rem; color: #4b4260; line-height: 1.5; margin-bottom: 0.6rem; flex: 1; }
  .card-link { align-self: flex-start; background: none; border: none; padding: 0; margin-bottom: 1rem; color: var(--violet); font-weight: 600; font-size: 0.85rem; cursor: pointer; font-family: inherit; }
  .card-link:hover { color: var(--violet-dark); text-decoration: underline; }
  /* Prix et boutons toujours alignés en bas de la carte */
  .card-foot { display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; margin-top: auto; min-height: 46px; }
  .price { font-size: 1.4rem; font-weight: 700; color: var(--violet); }

  /* 18e carte : conseil personnalisé (équilibre la grille) */
  .card-advice { background: linear-gradient(145deg, #1a0f2e, #4c1d95); color: white; border: 1px solid rgba(212,175,55,0.45); justify-content: center; text-align: center; padding: 2rem 1.4rem; gap: 0.8rem; align-items: center; }
  .card-advice:hover { transform: translateY(-6px); }
  .card-advice-icon { width: 60px; height: 60px; border-radius: 50%; background: rgba(212,175,55,0.15); color: var(--gold); display: flex; align-items: center; justify-content: center; }
  .card-advice h4 { color: white; font-size: 1.35rem; margin-bottom: 0; }
  .card-advice p { color: #e9d8fd; font-size: 0.92rem; line-height: 1.5; }
  .card-advice .btn { margin-top: 0.4rem; }

  /* ---------- Comment commander : cercles reliés par une ligne dorée (desktop) ---------- */
  .steps { position: relative; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; }
  .step { position: relative; z-index: 1; text-align: center; padding: 1.5rem 1rem; }
  .step-num { position: relative; z-index: 1; width: 52px; height: 52px; margin: 0 auto 1rem; border-radius: 50%; background: var(--night); color: var(--gold); font-family: 'Playfair Display', serif; font-size: 1.5rem; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 6px #faf8ff; }
  .step h4 { margin-bottom: 0.4rem; color: var(--night); }
  .step p { font-size: 0.9rem; color: #6b6080; line-height: 1.5; }
  @media (min-width: 800px) {
    .steps { grid-template-columns: repeat(3, 1fr); }
    .steps::before { content: ''; position: absolute; z-index: 0; top: calc(1.5rem + 26px); left: 16.66%; right: 16.66%; height: 1px; background: var(--gold); }
  }

  /* ---------- FAQ (accordéon fluide) ---------- */
  .faq { max-width: 820px; margin: 0 auto; display: flex; flex-direction: column; gap: 0.8rem; }
  .faq-item { background: white; border: 1px solid #eadffb; border-radius: 1rem; box-shadow: 0 4px 14px rgba(59,26,120,0.06); transition: border-color 0.25s, box-shadow 0.25s; }
  .faq-item.open { border-color: var(--gold); box-shadow: 0 10px 26px rgba(59,26,120,0.12); }
  .faq-q { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.05rem 1.25rem; background: none; border: none; cursor: pointer; text-align: left; font-family: inherit; font-weight: 600; font-size: 1rem; color: var(--night); line-height: 1.4; }
  .faq-q:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; border-radius: 1rem; }
  .faq-icon { flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; background: var(--lilac); color: var(--violet); display: flex; align-items: center; justify-content: center; font-size: 1.2rem; font-weight: 700; transition: transform 0.3s ease, background 0.3s; }
  .faq-item.open .faq-icon { transform: rotate(45deg); background: var(--gold); color: var(--night); }
  .faq-a { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.35s ease; }
  .faq-item.open .faq-a { grid-template-rows: 1fr; }
  .faq-a-inner { overflow: hidden; }
  .faq-a-inner p { padding: 0 1.25rem 1.2rem; color: #4b4260; font-size: 0.95rem; line-height: 1.65; }

  .cta { margin: 4rem auto 0; max-width: 1000px; padding: 0 1rem; }
  .cta-box { background: linear-gradient(135deg, #1a0f2e, #4c1d95); color: white; border-radius: 1.5rem; padding: 3rem 1.5rem; text-align: center; }
  .cta-box h3 { font-size: clamp(1.5rem, 4vw, 2.1rem); margin-bottom: 0.8rem; }
  .cta-box p { color: #e9d8fd; margin-bottom: 1.5rem; }

  /* ---------- Footer enrichi ---------- */
  .footer { margin-top: 4rem; background: var(--night); color: #c9a8e0; text-align: center; padding: 2.5rem 1rem 2rem; }
  .footer .logo-name { display: block; margin-bottom: 0.4rem; }
  .footer p { font-size: 0.85rem; margin-top: 0.4rem; }
  .footer-link { color: #e9d8fd; text-decoration: underline; text-underline-offset: 3px; transition: color 0.2s; }
  .footer-link:hover { color: var(--gold); }
  .footer-nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.6rem 1.6rem; margin: 1.4rem 0 1rem; }
  .footer-nav a { color: #e9d8fd; text-decoration: none; font-weight: 600; font-size: 0.92rem; transition: color 0.2s; }
  .footer-nav a:hover { color: var(--gold); }
  .footer-pay { display: inline-block; margin: 0.6rem 0 1rem; padding: 0.55rem 1.1rem; border: 1px solid rgba(212,175,55,0.4); border-radius: 999px; font-size: 0.82rem; color: #e9d8fd; }
  .footer-pay strong { color: var(--gold); font-weight: 600; }
  .socials { display: flex; justify-content: center; gap: 0.8rem; margin: 0.4rem 0 1.2rem; }
  .social { width: 42px; height: 42px; border-radius: 50%; border: 1px solid rgba(212,175,55,0.45); color: #e9d8fd; display: flex; align-items: center; justify-content: center; text-decoration: none; transition: background 0.2s, color 0.2s, transform 0.2s; }
  .social:hover { background: var(--gold); color: var(--night); transform: translateY(-2px); }
  .footer-sep { height: 1px; background: rgba(212,175,55,0.2); max-width: 520px; margin: 1.2rem auto 0; }

  .overlay { position: fixed; inset: 0; background: rgba(26,15,46,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 1rem; z-index: 60; animation: fadeIn 0.2s ease; }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .modal { background: white; border-radius: 1.25rem; max-width: 460px; width: 100%; padding: 1.5rem; max-height: 90vh; overflow-y: auto; animation: fadeUp 0.3s ease; }
  .modal h3 { font-size: 1.5rem; color: var(--night); }
  .input { width: 100%; padding: 0.7rem 1rem; border: 1px solid #d9d0ea; border-radius: 0.7rem; font-size: 1rem; font-family: inherit; }
  .input:focus { outline: 2px solid var(--violet); border-color: transparent; }
  .qty-btn { padding: 0.25rem 0.75rem; background: var(--lilac); color: var(--violet); border: none; border-radius: 0.4rem; cursor: pointer; font-weight: 700; }
  .pay-box { background: var(--lilac); padding: 0.9rem; border-radius: 0.8rem; }

  .toolbar { max-width: 640px; margin: 0 auto 2rem; display: flex; flex-direction: column; gap: 1rem; }
  .search { position: relative; }
  .search svg { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #8b7fa3; }
  .search input { width: 100%; padding: 0.85rem 1rem 0.85rem 2.8rem; border: 1px solid #d9d0ea; border-radius: 999px; font-size: 1rem; font-family: inherit; background: white; }
  .search input:focus { outline: 2px solid var(--violet); border-color: transparent; }
  .chips { display: flex; flex-wrap: wrap; gap: 0.6rem; justify-content: center; }
  .chip { padding: 0.5rem 1.2rem; border-radius: 999px; border: 1.5px solid #d9d0ea; background: white; color: var(--text); font-weight: 600; font-size: 0.9rem; cursor: pointer; font-family: inherit; transition: all 0.2s; }
  .chip:hover { border-color: var(--violet); color: var(--violet); }
  .chip.active { background: var(--violet); border-color: var(--violet); color: white; }
  .empty { text-align: center; color: #6b6080; padding: 3rem 1rem; }
  .empty button { margin-top: 1rem; }

  @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(37,211,102,0.5); } 70% { box-shadow: 0 0 0 16px rgba(37,211,102,0); } 100% { box-shadow: 0 0 0 0 rgba(37,211,102,0); } }
  .wa-float { position: fixed; right: 1rem; bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); z-index: 40; width: 58px; height: 58px; border-radius: 50%; background: #25D366; color: white; display: flex; align-items: center; justify-content: center; text-decoration: none; box-shadow: 0 8px 24px rgba(37,211,102,0.45); animation: pulse 2.5s infinite; transition: transform 0.2s; }
  .wa-float:hover { transform: scale(1.08); }

  /* ---------- Packs (cartes cliquables) ---------- */
  .packs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 1.8rem 1.5rem; }
  .pack-card { position: relative; cursor: pointer; background: linear-gradient(180deg, #ffffff, #fbf7ff); border: 2px solid var(--gold); border-radius: 1.25rem; padding: 1.7rem 1.3rem 1.3rem; box-shadow: 0 8px 26px rgba(59,26,120,0.12); display: flex; flex-direction: column; gap: 0.7rem; transition: transform 0.3s, box-shadow 0.3s; }
  .pack-card:hover { transform: translateY(-6px); box-shadow: 0 18px 40px rgba(59,26,120,0.2); }
  .pack-card:focus-visible { outline: 3px solid var(--gold); outline-offset: 3px; }
  .pack-card h4 { font-family: 'Playfair Display', Georgia, serif; font-size: 1.3rem; line-height: 1.3; color: var(--night); }
  .pack-badge { position: absolute; top: -14px; right: 16px; background: var(--gold); color: var(--night); font-size: 0.75rem; font-weight: 700; padding: 0.35rem 0.85rem; border-radius: 999px; box-shadow: 0 4px 12px rgba(212,175,55,0.4); }
  .pack-thumbs { display: flex; gap: 0.6rem; }
  .pack-thumb { width: 76px; height: 76px; border-radius: 0.8rem; overflow: hidden; background: var(--photo-bg); display: flex; align-items: center; justify-content: center; font-size: 1.8rem; }
  .pack-thumb img { width: 100%; height: 100%; object-fit: contain; display: block; transition: transform 0.4s ease; }
  .pack-card:hover .pack-thumb img { transform: scale(1.08); }
  .pack-compo { font-weight: 600; font-size: 0.9rem; color: var(--violet); }
  .pack-tagline { font-size: 0.88rem; color: #4b4260; line-height: 1.5; flex: 1; }
  .pack-more { font-size: 0.88rem; font-weight: 700; color: var(--violet); transition: transform 0.25s, color 0.25s; align-self: flex-start; }
  .pack-card:hover .pack-more { color: var(--violet-dark); transform: translateX(4px); }
  .pack-foot { display: flex; align-items: flex-end; justify-content: space-between; gap: 0.6rem; margin-top: auto; padding-top: 0.3rem; }
  .pack-old { display: block; text-decoration: line-through; color: #8b7fa3; font-size: 0.9rem; }

  /* ---------- Fenêtres d'aperçu (produit et pack) ---------- */
  .qv-overlay { position: fixed; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; padding: 1rem; background: rgba(26, 15, 46, 0.55); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }
  .qv-card { position: relative; width: min(980px, 100%); max-height: min(92vh, 760px); display: grid; grid-template-columns: 1fr 1.05fr; background: #fff; border-radius: 1.5rem; overflow: hidden; box-shadow: 0 30px 80px rgba(26, 15, 46, 0.45); }
  .qv-close { position: absolute; top: 14px; right: 14px; z-index: 3; width: 40px; height: 40px; border-radius: 50%; border: none; background: rgba(255, 255, 255, 0.92); color: var(--night); display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 14px rgba(26, 15, 46, 0.2); transition: transform 0.2s, background 0.2s; }
  .qv-close:hover { transform: rotate(90deg) scale(1.05); background: #fff; }
  .qv-close:focus-visible, .qv-tab:focus-visible, .qv-qty button:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }
  .qv-media { position: relative; display: flex; align-items: center; justify-content: center; padding: 2rem; min-height: 360px; background: radial-gradient(circle at 30% 20%, #ffffff, #efe4ff 72%); }
  .qv-media img { width: 100%; height: 100%; max-height: 440px; object-fit: contain; display: block; border-radius: 1rem; box-shadow: 0 18px 40px rgba(59, 26, 120, 0.25); }
  .qv-emoji { font-size: 6rem; }
  .qv-badge { position: absolute; top: 1rem; left: 1rem; background: var(--gold); color: var(--night); font-weight: 700; font-size: 0.78rem; padding: 0.4rem 0.9rem; border-radius: 999px; box-shadow: 0 4px 14px rgba(212, 175, 55, 0.45); }
  .qv-info { padding: 2rem 2rem 1.6rem; overflow-y: auto; display: flex; flex-direction: column; }
  .qv-cat { align-self: flex-start; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--violet); background: var(--lilac); padding: 0.25rem 0.75rem; border-radius: 999px; margin-bottom: 0.7rem; }
  .qv-title { font-family: 'Playfair Display', Georgia, serif; font-size: clamp(1.5rem, 3vw, 2rem); line-height: 1.2; color: var(--night); padding-right: 2.5rem; }
  .qv-meta { display: flex; align-items: baseline; gap: 0.8rem; margin: 0.6rem 0 0.4rem; flex-wrap: wrap; }
  .qv-price { font-size: 1.9rem; font-weight: 700; color: var(--violet); }
  .qv-old { font-size: 1.05rem; text-decoration: line-through; color: #8b7fa3; }
  .qv-vol { font-size: 0.85rem; font-weight: 600; color: #6b6080; background: #f3eefb; padding: 0.2rem 0.7rem; border-radius: 999px; }
  .qv-short { color: #4b4260; line-height: 1.5; font-size: 0.95rem; }
  .qv-tabs { display: flex; gap: 0.3rem; border-bottom: 1px solid #eee6fb; margin: 1.1rem 0 0.9rem; }
  .qv-tab { background: none; border: none; padding: 0.6rem 0.9rem; font-family: inherit; font-weight: 600; font-size: 0.92rem; color: #8b7fa3; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; transition: color 0.2s, border-color 0.2s; }
  .qv-tab:hover { color: var(--violet-dark); }
  .qv-tab.active { color: var(--violet-dark); border-bottom-color: var(--gold); }
  .qv-panel { min-height: 110px; animation: fadeUp 0.3s ease; font-size: 0.93rem; color: #3d3354; line-height: 1.6; }
  .qv-panel ul { list-style: none; }
  .qv-panel li { position: relative; padding-left: 1.5rem; margin-bottom: 0.5rem; }
  .qv-panel li::before { content: '✓'; position: absolute; left: 0; color: var(--violet); font-weight: 700; }
  .qv-note { margin-top: 0.7rem; font-size: 0.78rem; color: #8b7fa3; }
  .qv-buy { margin-top: auto; padding-top: 1.2rem; }
  .qv-qtyrow { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 0.9rem; flex-wrap: wrap; }
  .qv-qtylabel { font-weight: 600; font-size: 0.9rem; color: var(--night); }
  .qv-qty { display: inline-flex; align-items: center; border: 1.5px solid #d9d0ea; border-radius: 999px; overflow: hidden; }
  .qv-qty button { width: 40px; height: 40px; border: none; background: var(--lilac); color: var(--violet-dark); font-size: 1.3rem; font-weight: 700; cursor: pointer; font-family: inherit; }
  .qv-qty button:hover { background: #e6d4ff; }
  .qv-qty span { min-width: 44px; text-align: center; font-weight: 700; }
  .qv-total { font-weight: 700; color: var(--night); }
  .qv-total strong { color: var(--violet); font-size: 1.2rem; }
  .qv-actions { display: flex; flex-direction: column; gap: 0.6rem; }
  .qv-actions .btn { width: 100%; text-align: center; padding: 0.85rem 1rem; }
  .btn-wa { background: #25D366; color: #fff; box-shadow: 0 8px 22px rgba(37, 211, 102, 0.3); }
  .btn-wa:hover { background: #1fb957; }
  .qv-pre { margin-bottom: 0.8rem; padding: 0.65rem 0.9rem; background: #f5effe; color: #5b21b6; border-radius: 0.8rem; font-size: 0.85rem; font-weight: 600; }

  /* Fenêtre d'un pack */
  .pk-media { flex-direction: column; gap: 0.8rem; background: radial-gradient(circle at 30% 20%, #ffffff, #efe4ff 72%); }
  .pk-gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 0.8rem; width: 100%; margin-top: 1.4rem; }
  .pk-shot { background: var(--photo-bg); border-radius: 1rem; aspect-ratio: 1 / 1; display: flex; align-items: center; justify-content: center; overflow: hidden; font-size: 2.5rem; box-shadow: 0 12px 28px rgba(59, 26, 120, 0.25); }
  .pk-shot img { width: 100%; height: 100%; object-fit: contain; display: block; box-shadow: none; border-radius: 0; max-height: none; }
  .pk-h { font-family: 'Playfair Display', Georgia, serif; font-size: 1.1rem; color: var(--night); margin: 1rem 0 0.5rem; }
  .pk-list { list-style: none; }
  .pk-list li { display: flex; align-items: baseline; justify-content: space-between; gap: 0.8rem; padding: 0.5rem 0; border-bottom: 1px dashed #e4d8f7; font-size: 0.93rem; color: #3d3354; }
  .pk-list li span:last-child { color: #8b7fa3; font-size: 0.8rem; white-space: nowrap; }
  .pk-routine { list-style: none; counter-reset: pk; }
  .pk-routine li { position: relative; counter-increment: pk; padding: 0 0 0.6rem 2rem; font-size: 0.92rem; line-height: 1.55; color: #3d3354; }
  .pk-routine li::before { content: counter(pk); position: absolute; left: 0; top: 0; width: 1.4rem; height: 1.4rem; border-radius: 50%; background: var(--night); color: var(--gold); font-size: 0.75rem; font-weight: 700; display: flex; align-items: center; justify-content: center; }

  /* Titres sur 2 lignes minimum : prix et boutons alignés d'une carte à l'autre */
  @media (min-width: 560px) {
    .card h4 { min-height: 2.6em; }
    .pack-card h4 { min-height: 2.6em; }
  }

  @media (max-width: 760px) {
    .qv-overlay { padding: 0.6rem; align-items: flex-end; }
    .qv-card { grid-template-columns: 1fr; max-height: 94vh; overflow-y: auto; border-radius: 1.4rem; }
    .qv-media { min-height: 0; height: 260px; padding: 1.2rem; }
    .qv-media img { max-height: 230px; }
    .pk-media { height: auto; min-height: 0; padding: 1.2rem; }
    .pk-gallery { margin-top: 0.8rem; }
    .qv-info { overflow: visible; padding: 1.3rem 1.2rem 1.5rem; }
    .qv-title { padding-right: 0; }
  }

  @media (max-width: 600px) {
    .logo-sub { display: none; }
    .logo-img { height: 40px; }
    .header-inner { padding: 0.7rem 0.75rem; gap: 0.5rem; }
    .nav { gap: 0.9rem; }
    .nav a { font-size: 0.82rem; }
    .hero { padding: 3rem 1rem 5rem; }
    .section { padding-top: 3rem; }
    .card-visual { height: 200px; }
  }
`;

// Photo du produit : product.image + .jpg / .jpeg / .png / .webp (le site essaie dans cet ordre).
// Sans photo, l'emoji du produit s'affiche à la place.
const photoExtensions = ['jpg', 'jpeg', 'png', 'webp'];

function ProductImage({ product }) {
  const [extIndex, setExtIndex] = useState(0);
  if (extIndex >= photoExtensions.length) return <span>{product.emoji}</span>;
  const base = product.image || `/produits/${product.id}`;
  return (
    <img
      src={`${base}.${photoExtensions[extIndex]}`}
      alt={product.name}
      loading="lazy"
      onError={() => setExtIndex(extIndex + 1)}
    />
  );
}

// ---------- Icônes réseaux sociaux (SVG intégrés : rien à installer) ----------
function InstagramIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

function TikTokIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

// ---------- Bandeau « Ouverture » : compte à rebours + liste d'attente ----------
function getTimeLeft() {
  const diff = LAUNCH_DATE - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

const waitlistCss = `
  .wl { max-width: 1000px; margin: 3rem auto 0; padding: 0 1rem; }
  .wl-box { background: linear-gradient(135deg, #1a0f2e, #4c1d95); color: white; border-radius: 1.5rem; padding: 2.5rem 1.25rem; text-align: center; box-shadow: 0 18px 40px rgba(59,26,120,0.25); }
  .wl-eyebrow { display: inline-block; font-size: 0.72rem; letter-spacing: 0.25em; text-transform: uppercase; color: #d4af37; border: 1px solid rgba(212,175,55,0.5); padding: 0.35rem 0.9rem; border-radius: 999px; margin-bottom: 1rem; }
  .wl-box h3 { font-size: clamp(1.6rem, 5vw, 2.4rem); margin-bottom: 0.5rem; }
  .wl-perk { display: inline-block; font-size: 0.92rem; font-weight: 600; color: #d4af37; margin-bottom: 0.9rem; }
  .wl-box > p.wl-lead { color: #e9d8fd; max-width: 520px; margin: 0 auto 1.5rem; line-height: 1.5; }
  .wl-count { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.6rem; max-width: 420px; margin: 0 auto 1.8rem; }
  .wl-unit { background: rgba(255,255,255,0.08); border: 1px solid rgba(212,175,55,0.35); border-radius: 0.9rem; padding: 0.8rem 0.2rem; }
  .wl-unit strong { display: block; font-family: 'Playfair Display', Georgia, serif; font-size: clamp(1.4rem, 6vw, 2.1rem); color: #d4af37; line-height: 1; }
  .wl-unit span { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: #c9a8e0; }
  .wl-form { display: flex; flex-wrap: wrap; gap: 0.7rem; justify-content: center; max-width: 560px; margin: 0 auto; }
  .wl-form input[type="text"], .wl-form input[type="tel"] { flex: 1 1 200px; padding: 0.85rem 1.1rem; border-radius: 999px; border: none; font-size: 1rem; font-family: inherit; }
  .wl-form input:focus { outline: 2px solid #d4af37; }
  .wl-hp { position: absolute; left: -9999px; opacity: 0; height: 0; width: 0; }
  .wl-done { background: rgba(255,255,255,0.1); border: 1px solid rgba(212,175,55,0.4); border-radius: 1rem; padding: 1rem 1.2rem; max-width: 520px; margin: 0 auto; }
  .wl-note { font-size: 0.72rem; color: #b79ad6; margin: 1rem auto 0; max-width: 480px; }
`;

function WaitlistBanner({ sheetUrl = '', whatsappNumber = '' }) {
  const [timeLeft, setTimeLeft] = useState(undefined);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setTimeLeft(getTimeLeft());
    const timer = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    try {
      if (localStorage.getItem('ayd-waitlist') === 'ok') setDone(true);
    } catch (e) {}
    return () => clearInterval(timer);
  }, []);

  // Avant le chargement, ou après la date d'ouverture : le bandeau disparaît tout seul
  if (!timeLeft) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (honeypot) return; // robot : on ignore
    const digits = phone.replace(/\D/g, '');
    if (!name.trim()) {
      alert('Veuillez indiquer votre prénom.');
      return;
    }
    if (digits.length < 8 || digits.length > 15) {
      alert('Votre numéro WhatsApp semble incorrect.');
      return;
    }

    if (sheetUrl) {
      try {
        fetch(sheetUrl, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ type: 'waitlist', name: name.trim(), phone: phone.trim(), source: 'site' }),
        }).catch(() => {});
      } catch (err) {}
    } else if (whatsappNumber) {
      const msg = `Bonjour ${BRAND}, je m'appelle ${name.trim()}. Prévenez-moi dès l'ouverture de la boutique (le ${LAUNCH_LABEL}).`;
      window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
    }

    try {
      localStorage.setItem('ayd-waitlist', 'ok');
    } catch (err) {}
    setDone(true);
  };

  const units = [
    ['Jours', timeLeft.days],
    ['Heures', timeLeft.hours],
    ['Min', timeLeft.minutes],
    ['Sec', timeLeft.seconds],
  ];

  return (
    <section className="wl" id="ouverture">
      <style>{waitlistCss}</style>
      <div className="wl-box">
        <span className="wl-eyebrow">Bientôt disponible</span>
        <h3 className="serif">Ouverture le {LAUNCH_LABEL}</h3>
        <span className="wl-perk">⭐ Accès prioritaire dès l'ouverture le {LAUNCH_LABEL}</span>
        <p className="wl-lead">Laissez votre numéro WhatsApp et soyez prévenu(e) dès l'ouverture de la boutique {BRAND}.</p>

        <div className="wl-count" aria-label="Compte à rebours avant l'ouverture">
          {units.map(([label, value]) => (
            <div className="wl-unit" key={label}>
              <strong>{String(value).padStart(2, '0')}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        {done ? (
          <p className="wl-done">✅ Merci ! Nous vous écrirons sur WhatsApp dès l'ouverture de la boutique.</p>
        ) : (
          <form className="wl-form" onSubmit={handleSubmit}>
            <input className="wl-hp" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            <input type="text" placeholder="Votre prénom" value={name} onChange={(e) => setName(e.target.value)} />
            <input type="tel" placeholder="Votre numéro WhatsApp (ex. 07 00 00 00 00)" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <button type="submit" className="btn btn-gold">🔔 Me prévenir</button>
          </form>
        )}

        <p className="wl-note">
          En laissant votre numéro, vous acceptez d'être contacté(e) sur WhatsApp au sujet de l'ouverture. Aucun spam.
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Comportement commun aux fenêtres (produit et pack) :
// ouverture/fermeture animées (GSAP), blocage de Lenis, touche Échap, focus
// ---------------------------------------------------------------------------
const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useModalBehavior(onClose) {
  const overlayRef = useRef(null);
  const cardRef = useRef(null);
  const closeBtnRef = useRef(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Fermeture animée (puis démontage). Sans GSAP : fermeture immédiate.
  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    const g = typeof window !== 'undefined' ? window.gsap : null;
    if (g && !prefersReduced() && overlayRef.current && cardRef.current) {
      g.to(cardRef.current, { scale: 0.96, y: 10, opacity: 0, duration: 0.22, ease: 'power2.in' });
      g.to(overlayRef.current, { opacity: 0, duration: 0.26, ease: 'power1.out', onComplete: () => onCloseRef.current() });
    } else {
      onCloseRef.current();
    }
  }, []);

  // Ouverture animée (avant l'affichage : pas de flash)
  useLayoutEffect(() => {
    const g = window.gsap;
    if (g && !prefersReduced() && overlayRef.current && cardRef.current) {
      g.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' });
      g.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.94, y: 14 },
        { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' }
      );
    }
  }, []);

  // Blocage du défilement de la page (Lenis + body) pendant que la fenêtre est ouverte
  useEffect(() => {
    const lenis = window.__lenis;
    const body = document.body;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = body.style.overflow;
    const prevPadding = body.style.paddingRight;
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    if (lenis && typeof lenis.stop === 'function') lenis.stop();
    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPadding;
      const l = window.__lenis || lenis;
      if (l && typeof l.start === 'function') l.start();
    };
  }, []);

  // Touche Échap + focus sur la croix, puis retour du focus sur l'élément d'origine
  useEffect(() => {
    const previous = document.activeElement;
    if (closeBtnRef.current) closeBtnRef.current.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') requestClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previous && typeof previous.focus === 'function') previous.focus();
    };
  }, [requestClose]);

  return { overlayRef, cardRef, closeBtnRef, requestClose };
}

// ---------------------------------------------------------------------------
// Fenêtre d'aperçu rapide d'un produit
// mode : 'order' (commandes ouvertes) | 'prelaunch' (avant l'ouverture) | 'whatsapp' (WhatsApp seulement)
// ---------------------------------------------------------------------------
function ProductModal({ product, mode, whatsappNumber, onClose, onAdd }) {
  const [tab, setTab] = useState('benefits');
  const [qty, setQty] = useState(1);
  const { overlayRef, cardRef, closeBtnRef, requestClose } = useModalBehavior(onClose);

  const total = product.price * qty;
  const volumeText = product.volume ? ` (${product.volume})` : '';

  const waLink = (reserve) => {
    const message = `Bonjour ${BRAND}, je souhaite ${reserve ? 'réserver' : 'commander'} : ${product.name}${volumeText} x${qty} — Total : ${formatPrice(total).replace(' F', '')} FCFA (hors livraison)`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const goToWaitlist = () => {
    requestClose();
    setTimeout(() => {
      const el = document.getElementById('ouverture');
      if (!el) return;
      if (window.__lenis && typeof window.__lenis.scrollTo === 'function') window.__lenis.scrollTo(el, { offset: -84, duration: 1.2 });
      else el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 380);
  };

  const tabs = [
    ['benefits', 'Bienfaits'],
    ['ingredients', 'Ingrédients'],
    ['usage', 'Utilisation'],
  ];

  return (
    <div
      className="qv-overlay"
      ref={overlayRef}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        className="qv-card"
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qv-title"
        data-lenis-prevent="true"
      >
        <button type="button" className="qv-close" ref={closeBtnRef} onClick={requestClose} aria-label="Fermer l'aperçu">
          <X size={22} />
        </button>

        <div className="qv-media">
          {product.badge && <span className="qv-badge">{product.badge}</span>}
          <ProductImage product={product} />
        </div>

        <div className="qv-info">
          <span className="qv-cat">{product.category}</span>
          <h3 className="qv-title" id="qv-title">{product.name}</h3>
          <div className="qv-meta">
            <span className="qv-price">{formatPrice(product.price)}</span>
            {product.volume && <span className="qv-vol">{product.volume}</span>}
          </div>
          <p className="qv-short">{product.shortBenefit}</p>

          <div className="qv-tabs" role="tablist" aria-label="Détails du produit">
            {tabs.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`qv-tab ${tab === key ? 'active' : ''}`}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="qv-panel" role="tabpanel" key={tab}>
            {tab === 'benefits' && (
              <ul>
                {product.benefits.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
            {tab === 'ingredients' && <p>{product.ingredients}</p>}
            {tab === 'usage' && (
              <>
                <p>{product.usage}</p>
                <p className="qv-note">Faites un test sur une petite zone avant la première utilisation. Ne remplace pas un avis médical.</p>
              </>
            )}
          </div>

          <div className="qv-buy">
            {mode === 'prelaunch' && (
              <p className="qv-pre">🔒 Les commandes ouvrent le {LAUNCH_LABEL}. Réservez dès maintenant ou laissez votre numéro pour être prévenu(e).</p>
            )}

            <div className="qv-qtyrow">
              <span className="qv-qtylabel">Quantité</span>
              <div className="qv-qty">
                <button type="button" aria-label="Diminuer la quantité" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span aria-live="polite">{qty}</span>
                <button type="button" aria-label="Augmenter la quantité" onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
              </div>
              <span className="qv-total">Total : <strong>{formatPrice(total)}</strong></span>
            </div>

            <div className="qv-actions">
              {mode === 'order' && (
                <button
                  type="button"
                  className="btn btn-violet"
                  onClick={() => {
                    onAdd(product, qty);
                    requestClose();
                  }}
                >
                  Ajouter au panier · {formatPrice(total)}
                </button>
              )}
              {mode === 'prelaunch' && (
                <button type="button" className="btn btn-gold" onClick={goToWaitlist}>
                  🔔 Me prévenir à l'ouverture
                </button>
              )}
              <a className="btn btn-wa" href={waLink(mode === 'prelaunch')} target="_blank" rel="noreferrer">
                <MessageCircle size={18} style={{ verticalAlign: '-3px', marginRight: '0.5rem' }} />
                {mode === 'prelaunch' ? 'Réserver sur WhatsApp' : 'Commander sur WhatsApp'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fenêtre d'un pack : composition, économie, routine conseillée, réservation WhatsApp
// ---------------------------------------------------------------------------
function PackModal({ pack, mode, whatsappNumber, onClose, onAdd }) {
  const { overlayRef, cardRef, closeBtnRef, requestClose } = useModalBehavior(onClose);

  const included = pack.items.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const value = included.reduce((sum, p) => sum + p.price, 0);
  const saving = value - pack.price;
  const reserve = mode !== 'order';

  const message = `Bonjour ${BRAND}, je souhaite ${reserve ? 'réserver' : 'commander'} le ${pack.name} (${pack.compo}) — ${formatPrice(pack.price).replace(' F', '')} FCFA (hors livraison)`;
  const waHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  const goToWaitlist = () => {
    requestClose();
    setTimeout(() => {
      const el = document.getElementById('ouverture');
      if (!el) return;
      if (window.__lenis && typeof window.__lenis.scrollTo === 'function') window.__lenis.scrollTo(el, { offset: -84, duration: 1.2 });
      else el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 380);
  };

  return (
    <div
      className="qv-overlay"
      ref={overlayRef}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        className="qv-card"
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pk-title"
        data-lenis-prevent="true"
      >
        <button type="button" className="qv-close" ref={closeBtnRef} onClick={requestClose} aria-label="Fermer la fenêtre du pack">
          <X size={22} />
        </button>

        <div className="qv-media pk-media">
          {saving > 0 && <span className="qv-badge">Économie de {formatPrice(saving)}</span>}
          <div className="pk-gallery">
            {included.map((p) => (
              <div className="pk-shot" key={p.id} title={p.name}>
                <ProductImage product={p} />
              </div>
            ))}
          </div>
        </div>

        <div className="qv-info">
          <span className="qv-cat">{pack.category}</span>
          <h3 className="qv-title" id="pk-title">{pack.name}</h3>
          <div className="qv-meta">
            <span className="qv-price">{formatPrice(pack.price)}</span>
            {saving > 0 && <span className="qv-old">{formatPrice(value)}</span>}
          </div>
          <p className="qv-short">{pack.tagline}</p>

          <h4 className="pk-h">Soins inclus dans le pack</h4>
          <ul className="pk-list">
            {included.map((p) => (
              <li key={p.id}>
                <span>{p.name}</span>
                <span>{p.volume || formatPrice(p.price)}</span>
              </li>
            ))}
          </ul>

          <h4 className="pk-h">Routine conseillée</h4>
          <ol className="pk-routine">
            {pack.routine.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          <p className="qv-note">Faites un test sur une petite zone avant la première utilisation. Ne remplace pas un avis médical.</p>

          <div className="qv-buy">
            {mode === 'prelaunch' && (
              <p className="qv-pre">🔒 Les commandes ouvrent le {LAUNCH_LABEL}. Réservez dès maintenant ou laissez votre numéro pour être prévenu(e).</p>
            )}
            <div className="qv-actions">
              {mode === 'order' && (
                <button
                  type="button"
                  className="btn btn-violet"
                  onClick={() => {
                    onAdd({ id: pack.id, name: pack.name, price: pack.price, detail: pack.compo }, 1);
                    requestClose();
                  }}
                >
                  Ajouter au panier · {formatPrice(pack.price)}
                </button>
              )}
              {mode === 'prelaunch' && (
                <button type="button" className="btn btn-gold" onClick={goToWaitlist}>
                  🔔 Me prévenir à l'ouverture
                </button>
              )}
              <a className="btn btn-wa" href={waHref} target="_blank" rel="noreferrer">
                <MessageCircle size={18} style={{ verticalAlign: '-3px', marginRight: '0.5rem' }} />
                {reserve ? 'Réserver ce pack sur WhatsApp' : 'Commander ce pack sur WhatsApp'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// FAQ : accordéon fluide (un seul élément ouvert à la fois)
// ---------------------------------------------------------------------------
function FaqSection() {
  const [openIndex, setOpenIndex] = useState(-1);
  return (
    <section className="section" id="faq">
      <div className="section-title">
        <h3>Questions fréquentes (FAQ)</h3>
        <div className="divider" />
        <p>Les réponses aux questions que l'on nous pose le plus souvent.</p>
      </div>
      <div className="faq">
        {faqItems.map((item, i) => {
          const open = openIndex === i;
          return (
            <div className={`faq-item ${open ? 'open' : ''}`} key={i}>
              <button
                type="button"
                className="faq-q"
                aria-expanded={open}
                aria-controls={`faq-a-${i}`}
                id={`faq-q-${i}`}
                onClick={() => setOpenIndex(open ? -1 : i)}
              >
                <span>{item.q}</span>
                <span className="faq-icon" aria-hidden="true">+</span>
              </button>
              <div className="faq-a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                <div className="faq-a-inner">
                  <p>{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Home() {
  useMotion();
  const [cart, setCart] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerInfo, setCustomerInfo] = useState(emptyInfo);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tous');
  const [selected, setSelected] = useState(null);
  const [selectedPack, setSelectedPack] = useState(null);
  // Par défaut fermé : les commandes ne s'ouvrent qu'à la date d'ouverture (ou avec le code de test)
  const [ordersOpen, setOrdersOpen] = useState(false);

  useEffect(() => {
    let testMode = false;
    try {
      testMode = new URLSearchParams(window.location.search).get('test') === PREVIEW_CODE;
    } catch (e) {}
    const check = () => setOrdersOpen(testMode || Date.now() >= LAUNCH_DATE);
    check();
    const timer = setInterval(check, 5000);
    return () => clearInterval(timer);
  }, []);

  const filtered = products.filter((p) => {
    const matchFilter = activeFilter === 'Tous' || (p.tags || [p.category]).includes(activeFilter);
    const text = normalize([p.name, p.category, p.badge, p.shortBenefit, ...p.benefits].join(' '));
    const matchSearch = text.includes(normalize(searchTerm.trim()));
    return matchFilter && matchSearch;
  });

  // La 18e carte « conseil personnalisé » s'affiche quand toute la grille est visible
  const showAdviceCard = activeFilter === 'Tous' && !searchTerm.trim();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ayd-cart');
      if (saved) setCart(JSON.parse(saved));
    } catch (e) {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem('ayd-cart', JSON.stringify(cart));
    } catch (e) {}
  }, [cart, loaded]);

  const addToCart = (product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + qty } : i));
      return [...prev, { ...toCartItem(product), quantity: qty }];
    });
  };

  // Depuis une fenêtre d'aperçu (produit ou pack) : ajoute la quantité choisie puis montre le panier
  const addFromModal = (product, qty) => {
    addToCart(product, qty);
    setTimeout(() => setShowCart(true), 320);
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) removeFromCart(id);
    else setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

  const openPreview = (product) => setSelected(product);
  const openOnKey = (e, product) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPreview(product);
    }
  };
  const openPack = (pack) => setSelectedPack(pack);
  const openPackOnKey = (e, pack) => {
    if (e.target !== e.currentTarget) return; // ne pas intercepter les touches des boutons internes
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPack(pack);
    }
  };

  // Mode des fenêtres : commande / pré-lancement / WhatsApp seulement
  const modalMode = ordersOpen ? 'order' : IS_PRELAUNCH ? 'prelaunch' : 'whatsapp';

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const zone = deliveryZones.find((z) => z.id === customerInfo.zone);
  const deliveryFee = zone && typeof zone.fee === 'number' ? zone.fee : null;
  const isCod = customerInfo.paymentMethod === 'cod';
  const selectedPay = isCod ? null : paymentMethods[customerInfo.paymentMethod];
  const amountNow = cartTotal + (deliveryFee || 0);

  const formatF = (n) => `${n.toLocaleString('fr-FR')} F`;
  const feeText = !zone
    ? 'selon votre zone'
    : deliveryFee !== null
    ? formatF(deliveryFee)
    : zone.feeRange
    ? `${zone.feeRange} (confirmé sur WhatsApp)`
    : 'frais communiqués sur WhatsApp';

  const handleCheckout = (e) => {
    e.preventDefault();
    if (!ordersOpen) {
      alert(`Les commandes ouvrent le ${LAUNCH_LABEL}. Merci de votre patience !`);
      return;
    }
    if (!customerInfo.name.trim() || !customerInfo.phone.trim() || !customerInfo.zone || !customerInfo.address.trim()) {
      alert("Veuillez remplir le nom, le téléphone, la commune et l'adresse.");
      return;
    }
    if (customerInfo.phone.replace(/\D/g, '').length < 8) {
      alert('Votre numéro de téléphone semble incomplet.');
      return;
    }

    const orderId = 'AYD-' + Date.now().toString(36).toUpperCase().slice(-6);

    const lines = cart.map((i) => `• ${itemLabel(i)} x${i.quantity} = ${formatF(i.price * i.quantity)}`);

    const message = [
      `🛍️ *Nouvelle commande ${BRAND}* (n° ${orderId})`,
      '',
      ...lines,
      '',
      `🧾 Sous-total : ${formatF(cartTotal)}`,
      `🚚 Livraison (${zone.name}) : ${deliveryFee !== null ? formatF(deliveryFee) : zone.feeRange ? 'à confirmer (' + zone.feeRange + ')' : 'à confirmer, selon le tarif ' + DELIVERY_APP}`,
      `💰 *Total : ${formatF(amountNow)}*${deliveryFee === null ? ' + frais de livraison' : ''}`,
      '',
      isCod
        ? '💳 Paiement : à la livraison (espèces)'
        : `💳 Paiement : ${selectedPay.name} (${selectedPay.number})`,
      ...(isCod
        ? []
        : [`🔖 Référence de transaction : ${customerInfo.reference.trim() || "non indiquée (capture d'écran à envoyer dans cette conversation)"}`]),
      '',
      `👤 Nom : ${customerInfo.name}`,
      `📞 Téléphone : ${customerInfo.phone}`,
      `📍 Adresse : ${customerInfo.address}`,
      `🚚 Livraison via app ${DELIVERY_APP}`,
    ].join('\n');

    // Enregistrement dans Google Sheet (sans bloquer l'envoi sur WhatsApp en cas de problème)
    if (SHEET_URL) {
      try {
        fetch(SHEET_URL, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            orderId,
            name: customerInfo.name,
            phone: customerInfo.phone,
            zone: zone.name,
            address: customerInfo.address,
            items: cart.map((i) => `${itemLabel(i)} x${i.quantity}`).join(', '),
            subtotal: cartTotal,
            deliveryFee: deliveryFee !== null ? deliveryFee : zone.feeRange || 'à confirmer',
            total: amountNow,
            payment: isCod ? 'À la livraison' : selectedPay.name,
            reference: customerInfo.reference.trim(),
          }),
        }).catch(() => {});
      } catch (err) {}
    }

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');

    setCart([]);
    setShowCheckout(false);
    setShowCart(false);
    setCustomerInfo(emptyInfo);
  };

  return (
    <>
      <Head>
        <title>{BRAND} | Soins capillaires et de la peau naturels</title>
        <meta name="description" content={`${BRAND}, spécialisé dans les soins capillaires et de la peau. Huiles naturelles et soins pour vos cheveux et votre peau.`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet" />
      </Head>

      <style>{css}</style>
      <MotionStyles />

      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <a className="logo" href="#top" aria-label={`${BRAND}, accueil`}>
            <img className="logo-img" src="/logo-light.png" alt={BRAND} />
            <span className="logo-sub">Soins capillaires &amp; soins de la peau</span>
          </a>
          <nav className="nav" aria-label="Navigation principale">
            <a href="#packs">Packs</a>
            <a href="#produits">Produits</a>
            <a href="#commander">Commander</a>
          </nav>
          {ordersOpen && (
            <button className="cart-btn" onClick={() => setShowCart(true)} aria-label="Ouvrir le panier">
              <ShoppingCart size={26} />
              {cartCount > 0 && <span className="cart-badge" key={cartCount}>{cartCount}</span>}
            </button>
          )}
        </div>
      </header>

      {/* Hero (allégé : le logo est déjà dans l'en-tête) */}
      <section className="hero" id="top">
        <div className="hero-orbs" aria-hidden="true">
          <span className="hero-orb o1" />
          <span className="hero-orb o2" />
        </div>
        <div className="hero-inner">
          <span className="eyebrow">Cheveux &amp; peau</span>
          <h2>
            Sublimez vos cheveux et votre peau, <em>naturellement</em>
          </h2>
          <p>
            {BRAND} vous propose des huiles naturelles et une sélection de soins pour vos cheveux et votre peau.
          </p>
          <a href="#produits" className="btn btn-gold">Découvrir nos produits</a>
        </div>
      </section>

      {/* Réassurance (visible immédiatement, 3 cartes de même hauteur) */}
      <div className="trust">
        <div className="trust-item">
          <div className="trust-icon"><Leaf size={22} /></div>
          <div><strong>Huiles naturelles</strong><span>Et soins sélectionnés avec soin</span></div>
        </div>
        <div className="trust-item">
          <div className="trust-icon"><Smartphone size={22} /></div>
          <div><strong>Mobile Money &amp; espèces</strong><span>Wave, Orange Money, Moov Money</span></div>
        </div>
        <div className="trust-item">
          <div className="trust-icon"><Truck size={22} /></div>
          <div><strong>Livraison nationale</strong><span>Partout en Côte d'Ivoire</span></div>
        </div>
      </div>

      {/* Bandeau d'ouverture (compte à rebours + liste d'attente) */}
      <WaitlistBanner sheetUrl={SHEET_URL} whatsappNumber={WHATSAPP_NUMBER} />

      {/* Packs */}
      <section className="section" id="packs">
        <div className="section-title">
          <h3>Nos Packs</h3>
          <div className="divider" />
          <p>Associez plusieurs huiles et économisez sur votre commande. Cliquez sur un pack pour voir les détails.</p>
        </div>
        <div className="packs-grid">
          {packs.map((pack) => {
            const included = pack.items.map((id) => products.find((p) => p.id === id));
            const value = included.reduce((sum, p) => sum + p.price, 0);
            const saving = value - pack.price;
            return (
              <div
                className="pack-card"
                key={pack.id}
                role="button"
                tabIndex={0}
                aria-label={`Voir le pack : ${pack.name}`}
                onClick={() => openPack(pack)}
                onKeyDown={(e) => openPackOnKey(e, pack)}
              >
                {saving > 0 && <span className="pack-badge">Économie de {formatF(saving)}</span>}
                <span className="tag">{pack.category}</span>
                <h4>{pack.name}</h4>
                <div className="pack-thumbs">
                  {included.map((p) => (
                    <div className="pack-thumb" key={p.id} title={p.name}>
                      <ProductImage product={p} />
                    </div>
                  ))}
                </div>
                <p className="pack-compo">{pack.compo}</p>
                <p className="pack-tagline">{pack.tagline}</p>
                <span className="pack-more">Voir le pack →</span>
                <div className="pack-foot">
                  <div>
                    {saving > 0 && <span className="pack-old">{formatF(value)}</span>}
                    <span className="price">{formatF(pack.price)}</span>
                  </div>
                  {ordersOpen ? (
                    <button
                      className="btn btn-violet"
                      style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart({ id: pack.id, name: pack.name, price: pack.price, detail: pack.compo });
                      }}
                    >
                      + Panier
                    </button>
                  ) : (
                    <button className="btn" disabled style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }} onClick={(e) => e.stopPropagation()}>Bientôt</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Produits */}
      <main className="section" id="produits">
        <div className="section-title">
          <h3>Nos Produits</h3>
          <div className="divider" />
          <p>Huiles naturelles et soins pour vos cheveux et votre peau. Cliquez sur un produit pour voir les détails, ou sur le bouton WhatsApp si vous avez des préoccupations.</p>
        </div>
        {!ordersOpen && (
          <p style={{ textAlign: 'center', maxWidth: '560px', margin: '-1rem auto 2rem', background: '#f5effe', color: '#5b21b6', padding: '0.8rem 1rem', borderRadius: '0.8rem', fontSize: '0.92rem', fontWeight: 600 }}>
            🔒 Les commandes ouvrent le {LAUNCH_LABEL}. Découvrez dès maintenant nos produits !
          </p>
        )}
        <div className="toolbar">
          <div className="search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Rechercher un produit (ricin, shampooing, chute...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="chips">
            {filters.map((f) => (
              <button key={f} className={`chip ${activeFilter === f ? 'active' : ''}`} onClick={() => setActiveFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="grid">
          {filtered.map((product) => (
            <div key={product.id} className="card">
              <div
                className="card-visual"
                role="button"
                tabIndex={0}
                aria-label={`Aperçu rapide : ${product.name}`}
                onClick={() => openPreview(product)}
                onKeyDown={(e) => openOnKey(e, product)}
              >
                <ProductImage product={product} />
                {product.badge && <span className="card-badge">{product.badge}</span>}
                <span className="card-peek">Aperçu rapide</span>
              </div>
              <div className="card-body">
                <span className="tag">{product.category}</span>
                <h4
                  className="card-title"
                  role="button"
                  tabIndex={0}
                  onClick={() => openPreview(product)}
                  onKeyDown={(e) => openOnKey(e, product)}
                >
                  {product.name}
                </h4>
                {product.volume && <p className="card-volume">{product.volume}</p>}
                <p className="card-short">{product.shortBenefit}</p>
                <button type="button" className="card-link" onClick={() => openPreview(product)}>
                  Voir les détails →
                </button>
                <div className="card-foot">
                  <span className="price">{product.price.toLocaleString('fr-FR')} F</span>
                  {ordersOpen ? (
                    <button className="btn btn-violet" style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }} onClick={() => addToCart(product)}>
                      + Panier
                    </button>
                  ) : (
                    <button className="btn" disabled style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}>
                      Bientôt
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* 18e carte : conseil personnalisé via WhatsApp */}
          {showAdviceCard && (
            <div className="card card-advice">
              <div className="card-advice-icon"><MessageCircle size={28} /></div>
              <h4 className="serif">Besoin d'un conseil personnalisé ?</h4>
              <p>Dites-nous votre besoin (chute, taches, peau sèche...) et nous vous aidons à choisir le soin adapté.</p>
              <a
                className="btn btn-wa"
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Bonjour ${BRAND}, j'aimerais un conseil pour choisir mon soin.`)}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} style={{ verticalAlign: '-3px', marginRight: '0.5rem' }} />
                Demander conseil sur WhatsApp
              </a>
            </div>
          )}
        </div>
        {filtered.length === 0 && (
          <div className="empty">
            <p>Aucun produit ne correspond à votre recherche.</p>
            <button className="btn btn-violet" onClick={() => { setSearchTerm(''); setActiveFilter('Tous'); }}>
              Voir tous les produits
            </button>
          </div>
        )}
      </main>

      {/* Comment commander */}
      <section className="section" id="commander">
        <div className="section-title">
          <h3>Comment commander ?</h3>
          <div className="divider" />
        </div>
        <div className="steps">
          <div className="step">
            <div className="step-num">1</div>
            <h4>Choisissez</h4>
            {ordersOpen ? (
              <p>Ajoutez vos produits préférés au panier.</p>
            ) : (
              <p>Parcourez nos soins et pré-réservez sur WhatsApp en attendant l'ouverture du {LAUNCH_LABEL}.</p>
            )}
          </div>
          <div className="step">
            <div className="step-num">2</div>
            <h4>Envoyez votre commande</h4>
            <p>Remplissez vos infos : votre commande s'envoie par WhatsApp.</p>
          </div>
          <div className="step">
            <div className="step-num">3</div>
            <h4>Payez &amp; recevez</h4>
            <p>Payez par Mobile Money, nous confirmons puis vous êtes livré, ou payez en espèces avec le livreur.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FaqSection />

      {/* Appel à l'action */}
      <section className="cta">
        <div className="cta-box">
          <h3 className="serif">Une question sur nos soins ?</h3>
          <p>Écrivez-nous sur WhatsApp, nous vous conseillons le produit adapté à votre besoin.</p>
          <a className="btn btn-gold" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
            <MessageCircle size={18} style={{ verticalAlign: '-3px', marginRight: '0.5rem' }} />
            Discuter sur WhatsApp
          </a>
        </div>
      </section>

      {/* Bouton WhatsApp flottant */}
      <a
        className="wa-float"
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Bonjour ${BRAND}, j'ai une question.`)}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Discuter sur WhatsApp"
      >
        <MessageCircle size={28} />
      </a>

      {/* Fenêtre d'aperçu rapide d'un produit */}
      {selected && (
        <ProductModal
          key={selected.id}
          product={selected}
          mode={modalMode}
          whatsappNumber={WHATSAPP_NUMBER}
          onClose={() => setSelected(null)}
          onAdd={addFromModal}
        />
      )}

      {/* Fenêtre d'un pack */}
      {selectedPack && (
        <PackModal
          key={selectedPack.id}
          pack={selectedPack}
          mode={modalMode}
          whatsappNumber={WHATSAPP_NUMBER}
          onClose={() => setSelectedPack(null)}
          onAdd={addFromModal}
        />
      )}

      {/* Panier */}
      {showCart && (
        <div className="overlay" onClick={() => setShowCart(false)}>
          <div className="modal" data-lenis-prevent="true" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Votre Panier</h3>
              <button onClick={() => setShowCart(false)} aria-label="Fermer" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>

            {cart.length === 0 ? (
              <p style={{ color: '#6b6080', textAlign: 'center', padding: '2rem 0' }}>Votre panier est vide</p>
            ) : (
              <>
                <div style={{ marginBottom: '1rem' }}>
                  {cart.map((item) => (
                    <div key={item.id} style={{ borderBottom: '1px solid #eee6fb', paddingBottom: '1rem', marginBottom: '1rem' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.95rem', color: '#1a0f2e' }}>{item.name}</h4>
                      {(item.detail || item.volume) && <p style={{ fontSize: '0.8rem', color: '#6b6080', marginTop: '0.15rem' }}>{item.detail || item.volume}</p>}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                        <span style={{ padding: '0 0.5rem' }}>{item.quantity}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                        <span style={{ marginLeft: 'auto', fontWeight: 600 }}>{(item.price * item.quantity).toLocaleString('fr-FR')} F</span>
                      </div>
                      <button onClick={() => removeFromCart(item.id)} style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.15rem', marginBottom: '1rem', color: '#7c3aed' }}>
                  <span>Total :</span>
                  <span>{cartTotal.toLocaleString('fr-FR')} F</span>
                </div>
                <button className="btn btn-violet" style={{ width: '100%' }} onClick={() => { setShowCart(false); setShowCheckout(true); }}>
                  Passer la commande
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Checkout */}
      {showCheckout && (
        <div className="overlay">
          <div className="modal" data-lenis-prevent="true">
            <h3 style={{ marginBottom: '1rem' }}>Finaliser la commande</h3>

            <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input className="input" type="text" placeholder="Nom complet" value={customerInfo.name}
                onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })} />
              <input className="input" type="tel" placeholder="Téléphone (WhatsApp de préférence)" value={customerInfo.phone}
                onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })} />

              <select className="input" value={customerInfo.zone}
                onChange={(e) => setCustomerInfo({ ...customerInfo, zone: e.target.value })}>
                <option value="">Commune / ville de livraison</option>
                {deliveryZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}{typeof z.fee === 'number' ? ` - ${formatF(z.fee)}` : z.feeRange ? ` - ${z.feeRange}` : ''}
                  </option>
                ))}
              </select>

              <textarea className="input" placeholder="Quartier, repère, précisions (ex : près de la pharmacie...)" rows="3" value={customerInfo.address}
                onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })} />

              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: '#1a0f2e' }}>Mode de paiement</label>
                <select className="input" value={customerInfo.paymentMethod}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, paymentMethod: e.target.value })}>
                  {Object.entries(paymentMethods).map(([key, m]) => (
                    <option key={key} value={key}>{m.name}</option>
                  ))}
                  {COD_ENABLED && <option value="cod">Paiement à la livraison (espèces)</option>}
                </select>
              </div>

              <div className="pay-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span>Sous-total</span><span>{formatF(cartTotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginTop: '0.3rem' }}>
                  <span>Livraison</span><span style={{ textAlign: 'right' }}>{feeText}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.2rem', color: '#7c3aed', marginTop: '0.6rem', paddingTop: '0.6rem', borderTop: '1px solid #d9c8f5' }}>
                  <span>Total</span><span>{formatF(amountNow)}{deliveryFee === null && zone ? ' +' : ''}</span>
                </div>

                {isCod ? (
                  <p style={{ fontSize: '0.85rem', color: '#1a0f2e', marginTop: '0.8rem' }}>
                    Vous payez <strong>en espèces à la réception</strong>. Nous vous contactons sur WhatsApp pour confirmer la commande avant l'envoi.
                  </p>
                ) : (
                  <>
                    <p style={{ fontSize: '0.85rem', color: '#1a0f2e', marginTop: '0.8rem' }}>
                      1. Envoyez <strong>{formatF(amountNow)}</strong> par <strong>{selectedPay.name}</strong> au <strong>{selectedPay.number}</strong>.
                    </p>
                    <p style={{ fontSize: '0.85rem', color: '#1a0f2e', marginTop: '0.4rem' }}>
                      2. Indiquez ci-dessous la référence de la transaction (reçue par SMS) :
                    </p>
                    <input className="input" style={{ marginTop: '0.5rem' }} type="text" placeholder="Référence de transaction"
                      value={customerInfo.reference}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, reference: e.target.value })} />
                    <p style={{ fontSize: '0.75rem', color: '#6b6080', marginTop: '0.5rem' }}>
                      Vous pouvez aussi joindre la capture d'écran du paiement dans la conversation WhatsApp.
                    </p>
                  </>
                )}
                <p style={{ fontSize: '0.75rem', color: '#6b6080', marginTop: '0.6rem' }}>
                  En cliquant sur « Envoyer ma commande », WhatsApp s'ouvre avec votre commande : envoyez-la pour la valider.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1, padding: '0.7rem 0.5rem' }} onClick={() => setShowCheckout(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-violet" style={{ flex: 1, padding: '0.7rem 0.5rem' }}>
                  Envoyer ma commande
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer enrichi */}
      <footer className="footer">
        <img src="/logo-light.png" alt={BRAND} style={{ height: '90px', width: 'auto', display: 'block', margin: '0 auto 0.8rem' }} />
        <p>Soins capillaires &amp; soins de la peau par Aydan • CÔTE D'IVOIRE, Abidjan</p>

        <nav className="footer-nav" aria-label="Liens rapides">
          <a href="#packs">Packs</a>
          <a href="#produits">Produits</a>
          <a href="#commander">Commander</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div className="footer-pay">
          Paiements acceptés : <strong>Wave · Orange Money · Moov Money · Espèces</strong>
        </div>

        <div className="socials">
          {INSTAGRAM_URL && (
            <a className="social" href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram">
              <InstagramIcon />
            </a>
          )}
          {TIKTOK_URL && (
            <a className="social" href={TIKTOK_URL} target="_blank" rel="noreferrer" aria-label="TikTok">
              <TikTokIcon />
            </a>
          )}
          <a className="social" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" aria-label="WhatsApp">
            <MessageCircle size={20} />
          </a>
        </div>

        <p>
          <a className="footer-link" href="mailto:aydancosmetics444@gmail.com">aydancosmetics444@gmail.com</a>
          {' • '}
          <a className="footer-link" href="tel:+2250152105101">0152105101</a>
        </p>
        <div className="footer-sep" />
        <p>© {new Date().getFullYear()} {BRAND}. Tous droits réservés.</p>
      </footer>

      {/* Scripts d'animation (Lenis + GSAP + ScrollTrigger), chargés en bas de page */}
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" strategy="afterInteractive" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" strategy="afterInteractive" />
      <Script src="https://cdn.jsdelivr.net/npm/lenis@1.3.4/dist/lenis.min.js" strategy="afterInteractive" />
    </>
  );
}
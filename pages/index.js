import React, { useState, useEffect } from 'react';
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

const BRAND = 'AYD.Cosmetics';

const products = [
  { id: 1, name: "Huile d'amande douce", price: 1500, category: 'Cheveux & Cuir chevelu', emoji: '🌰', benefits: ['Hydrate le cuir chevelu', 'Aide à stimuler la repousse', 'Contribue à atténuer les cernes', 'Soin de la peau'] },
  { id: 2, name: 'Huile de fenugrec', price: 1500, category: 'Cheveux & Corps', emoji: '🌿', benefits: ['Aide à limiter la chute', 'Favorise la croissance', 'Renforce et hydrate', 'Soin de la peau'] },
  { id: 3, name: 'Huile de nila bleu', price: 2500, category: 'Anti-taches & Peau', emoji: '💙', benefits: ['Aide à unifier le teint', 'Contribue à réduire les taches', 'Aide à atténuer les cicatrices', 'Nourrit les cheveux'] },
  { id: 4, name: "Huile d'akpi", price: 2000, category: 'Corps & Peau', emoji: '🌱', benefits: ['Aide à raffermir la peau', 'Contribue à réduire les ridules', 'Améliore la texture', 'Idéale pour le massage'] },
  { id: 5, name: 'Huile de chébé', price: 1500, category: 'Cheveux', emoji: '✨', benefits: ['Limite la casse', 'Favorise la croissance', 'Action anti-chute', 'Aide à réparer les pointes fourchues'] },
  { id: 6, name: "Huile d'argan", price: 1500, category: 'Cheveux & Peau Premium', emoji: '👑', benefits: ['Hydratation profonde', 'Nourrit la peau', 'Soin anti-âge', 'Renforce les follicules'] },
  { id: 7, name: 'Huile de ricin', price: 2000, category: 'Cheveux & Cils', emoji: '💧', benefits: ['Régénère et nourrit', 'Aide à prévenir la chute', 'Renforce les ongles', 'Favorise la pousse des cils & sourcils'] },
  { id: 8, name: 'Huile de hachiche', price: 1500, category: 'Cheveux Secs', emoji: '🍃', benefits: ['Nourrit les cheveux secs', 'Renforce les follicules', 'Réduit les frisottis', 'Apporte de la brillance'] },
  { id: 9, name: 'Huile de carotte', price: 2000, category: 'Bronzage & Vitalité', emoji: '🥕', benefits: ['Facilite le bronzage', 'Hydrate la peau', 'Redonne de la vitalité', 'Éclat naturel des cheveux'] },
  { id: 10, name: 'Vaseline Blueseal 100 ml', price: 1200, category: 'Peau & Lèvres', emoji: '🧴', benefits: ['Aide à réparer les peaux et lèvres sèches', 'Contribue à hydrater les cheveux', 'Format pratique de 100 ml'] },
  { id: 11, name: 'Gel douche Sivoderm abricot 250 ml', price: 700, category: 'Corps & Visage', emoji: '🧴', benefits: ['Nettoie et purifie la peau', 'Exfolie grâce au noyau d\'abricot', 'Apporte douceur et éclat, visage et corps'] },
  { id: 12, name: 'Shampooing anti-pelliculaire Sivoderm 250 ml', price: 1000, category: 'Cheveux & Cuir chevelu', emoji: '🧴', benefits: ['Nettoie en douceur cheveux et cuir chevelu', 'Apporte brillance et souplesse', 'Version anti-pelliculaire'] },
  { id: 13, name: 'Lait Clairmen pour homme', price: 1500, category: 'Peau Homme', emoji: '🧴', benefits: ['Hydrate et protège la peau', 'Harmonise le teint et atténue les taches', 'Non gras, absorption rapide'] },
  { id: 14, name: 'Gel douche Clairmen pour homme 500 ml', price: 1000, category: 'Peau Homme', emoji: '🚿', benefits: ['Agit sur l\'éclat de la peau des hommes', 'Cible le teint terne et les irrégularités', 'Hydrate intensément la peau'] },
  { id: 15, name: 'Daybyday Men 3 en 1 500 ml', price: 1000, category: 'Corps, Visage & Cheveux', emoji: '🧼', benefits: ['Nettoie corps, visage et cheveux en un seul geste', 'Parfum tonifiant et masculin, fraîcheur instantanée', 'Hydrate et laisse une fraîcheur longue durée', 'Protège et revitalise peau et cheveux'] },
  { id: 16, name: 'Daybyday lait hydratant aloe vera 500 ml', price: 700, category: 'Peau & Corps', emoji: '🌵', benefits: ['Assouplit, nourrit et apaise les peaux sèches', 'Texture non collante et non grasse, pénétration rapide', 'Peau soyeuse et confortable', 'Convient à toute la famille'] },
  { id: 17, name: 'Daybyday lait hydratant amande douce 500 ml', price: 700, category: 'Peau & Corps', emoji: '🥛', benefits: ['Nourrit et assouplit la peau', 'Apaise les tiraillements', 'Protège du dessèchement cutané'] },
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

// Filtres : chaque produit (par son id) appartient à une ou plusieurs catégories
const filters = ['Tous', 'Cheveux', 'Peau', 'Corps'];
const productTags = {
  1: ['Cheveux', 'Peau'],
  2: ['Cheveux', 'Corps'],
  3: ['Peau', 'Cheveux'],
  4: ['Corps', 'Peau'],
  5: ['Cheveux'],
  6: ['Cheveux', 'Peau'],
  7: ['Cheveux'],
  8: ['Cheveux'],
  9: ['Peau', 'Corps'],
  10: ['Peau', 'Cheveux'],
  11: ['Corps', 'Peau'],
  12: ['Cheveux'],
  13: ['Peau', 'Corps'],
  14: ['Peau', 'Corps'],
  15: ['Corps', 'Peau', 'Cheveux'],
  16: ['Peau', 'Corps'],
  17: ['Peau', 'Corps'],
};

// Packs : items = numéros des huiles incluses (voir la liste products), price = prix du pack en FCFA
const packs = [
  {
    id: 'pack-1',
    name: 'Pack Pousse & Anti-Casse Ultime',
    category: 'Cheveux',
    items: [2, 5, 7],
    compo: 'Fenugrec + chébé + ricin',
    price: 4500,
    tagline: 'Le combo pour aider à limiter la casse, favoriser la repousse des bords et la longueur de vos cheveux crépus ou frisés.',
  },
  {
    id: 'pack-2',
    name: 'Pack Teint Parfait & Éclat Corps',
    category: 'Peau',
    items: [3, 4],
    compo: 'Nila bleu + akpi',
    price: 4000,
    tagline: "L'alliance du nila bleu, pour aider à unifier le teint et atténuer les taches, et de l'akpi, pour nourrir et raffermir la peau du corps.",
  },
  {
    id: 'pack-3',
    name: 'Pack 100% Hydratation & Douceur',
    category: 'Cheveux & Peau',
    items: [1, 6, 9],
    compo: 'Amande douce + argan + carotte',
    price: 4000,
    tagline: "Le kit complet pour hydrater le cuir chevelu, apporter de l'éclat au visage et garder une peau pleine de vitalité au quotidien.",
  },
];

// Texte d'une ligne du panier (les packs affichent leur composition)
const itemLabel = (i) => (i.detail ? `${i.name} (${i.detail})` : i.name);

// Enlève les accents et met en minuscules (pour que "ricin" trouve "Ricin", "argan" trouve "Argan"...)
const normalize = (text) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const css = `
  :root {
    --violet: #7c3aed;
    --violet-dark: #5b21b6;
    --night: #1a0f2e;
    --lilac: #f5effe;
    --gold: #d4af37;
    --text: #2b2140;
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
  #top, #packs, #produits, #commander { scroll-margin-top: 76px; }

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
  .hero-logo { height: 130px; width: auto; display: block; margin: 0 auto 1.2rem; }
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

  /* ---------- Hero : visible immédiatement (aucun opacity: 0 au départ) ---------- */
  .hero {
    position: relative; overflow: hidden; color: white; text-align: center;
    padding: 5rem 1.25rem 6rem;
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

  .trust { max-width: 1000px; margin: -2.5rem auto 0; padding: 0 1rem; position: relative; z-index: 2; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
  .trust-item { background: white; border-radius: 1rem; padding: 1.1rem 1.25rem; display: flex; align-items: center; gap: 0.9rem; box-shadow: 0 10px 30px rgba(59, 26, 120, 0.12); }
  .trust-icon { width: 44px; height: 44px; border-radius: 50%; background: var(--lilac); color: var(--violet); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .trust-item strong { display: block; font-size: 0.95rem; }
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
  /* Image entière (jamais coupée) avec un peu d'espace autour */
  .card-visual { height: 220px; padding: 16px; overflow: hidden; display: flex; align-items: center; justify-content: center; font-size: 3.5rem; background: linear-gradient(135deg, #ede1ff, #f9f3ff); }
  .card-visual img { width: 100%; height: 100%; object-fit: contain; display: block; transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1); }
  .card:hover .card-visual img { transform: scale(1.06); }
  .card-body { padding: 1.1rem 1.25rem 1.25rem; display: flex; flex-direction: column; flex: 1; }
  .tag { align-self: flex-start; font-size: 0.7rem; font-weight: 600; letter-spacing: 0.05em; color: var(--violet); background: var(--lilac); padding: 0.25rem 0.7rem; border-radius: 999px; margin-bottom: 0.7rem; }
  .card h4 { font-family: 'Playfair Display', Georgia, serif; font-size: 1.2rem; line-height: 1.3; color: var(--night); margin-bottom: 0.6rem; }
  .card ul { list-style: none; font-size: 0.88rem; color: #4b4260; margin-bottom: 1.1rem; flex: 1; }
  .card li { margin-bottom: 0.3rem; padding-left: 1.2rem; position: relative; }
  .card li::before { content: '✓'; position: absolute; left: 0; color: var(--violet); font-weight: 700; }
  /* Prix et boutons toujours alignés en bas de la carte */
  .card-foot { display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; margin-top: auto; min-height: 46px; }
  .price { font-size: 1.4rem; font-weight: 700; color: var(--violet); }

  .steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; }
  .step { text-align: center; padding: 1.5rem 1rem; }
  .step-num { width: 52px; height: 52px; margin: 0 auto 1rem; border-radius: 50%; background: var(--night); color: var(--gold); font-family: 'Playfair Display', serif; font-size: 1.5rem; display: flex; align-items: center; justify-content: center; }
  .step h4 { margin-bottom: 0.4rem; color: var(--night); }
  .step p { font-size: 0.9rem; color: #6b6080; line-height: 1.5; }

  .cta { margin: 4rem auto 0; max-width: 1000px; padding: 0 1rem; }
  .cta-box { background: linear-gradient(135deg, #1a0f2e, #4c1d95); color: white; border-radius: 1.5rem; padding: 3rem 1.5rem; text-align: center; }
  .cta-box h3 { font-size: clamp(1.5rem, 4vw, 2.1rem); margin-bottom: 0.8rem; }
  .cta-box p { color: #e9d8fd; margin-bottom: 1.5rem; }

  .footer { margin-top: 4rem; background: var(--night); color: #c9a8e0; text-align: center; padding: 2.5rem 1rem; }
  .footer .logo-name { display: block; margin-bottom: 0.4rem; }
  .footer p { font-size: 0.85rem; margin-top: 0.4rem; }
  .footer-link { color: #e9d8fd; text-decoration: underline; text-underline-offset: 3px; transition: color 0.2s; }
  .footer-link:hover { color: var(--gold); }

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

  /* ---------- Packs ---------- */
  .packs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 1.8rem 1.5rem; }
  .pack-card { position: relative; background: linear-gradient(180deg, #ffffff, #fbf7ff); border: 2px solid var(--gold); border-radius: 1.25rem; padding: 1.7rem 1.3rem 1.3rem; box-shadow: 0 8px 26px rgba(59,26,120,0.12); display: flex; flex-direction: column; gap: 0.7rem; transition: transform 0.3s, box-shadow 0.3s; }
  .pack-card:hover { transform: translateY(-6px); box-shadow: 0 18px 40px rgba(59,26,120,0.2); }
  .pack-card h4 { font-family: 'Playfair Display', Georgia, serif; font-size: 1.3rem; line-height: 1.3; color: var(--night); }
  .pack-badge { position: absolute; top: -14px; right: 16px; background: var(--gold); color: var(--night); font-size: 0.75rem; font-weight: 700; padding: 0.35rem 0.85rem; border-radius: 999px; box-shadow: 0 4px 12px rgba(212,175,55,0.4); }
  .pack-thumbs { display: flex; gap: 0.6rem; }
  .pack-thumb { width: 76px; height: 76px; padding: 5px; border-radius: 0.8rem; overflow: hidden; background: var(--lilac); display: flex; align-items: center; justify-content: center; font-size: 1.8rem; }
  .pack-thumb img { width: 100%; height: 100%; object-fit: contain; display: block; transition: transform 0.4s ease; }
  .pack-card:hover .pack-thumb img { transform: scale(1.08); }
  .pack-compo { font-weight: 600; font-size: 0.9rem; color: var(--violet); }
  .pack-tagline { font-size: 0.88rem; color: #4b4260; line-height: 1.5; flex: 1; }
  .pack-foot { display: flex; align-items: flex-end; justify-content: space-between; gap: 0.6rem; margin-top: auto; padding-top: 0.3rem; }
  .pack-old { display: block; text-decoration: line-through; color: #8b7fa3; font-size: 0.9rem; }

  /* Titres sur 2 lignes minimum : prix et boutons alignés d'une carte à l'autre */
  @media (min-width: 560px) {
    .card h4 { min-height: 2.6em; }
    .pack-card h4 { min-height: 2.6em; }
  }

  @media (max-width: 600px) {
    .logo-sub { display: none; }
    .logo-img { height: 40px; }
    .header-inner { padding: 0.7rem 0.75rem; gap: 0.5rem; }
    .nav { gap: 0.9rem; }
    .nav a { font-size: 0.82rem; }
    .hero-logo { height: 100px; }
    .hero { padding: 3.5rem 1rem 5rem; }
    .section { padding-top: 3rem; }
    .card-visual { height: 200px; }
  }
`;

// Photo du produit : /public/produits/1.jpg, 2.jpg... (jpg, jpeg, png ou webp). Sans photo, l'emoji s'affiche.
const photoExtensions = ['jpg', 'jpeg', 'png', 'webp'];

function ProductImage({ product }) {
  const [extIndex, setExtIndex] = useState(0);
  if (extIndex >= photoExtensions.length) return <span>{product.emoji}</span>;
  return (
    <img
      src={`/produits/${product.id}.${photoExtensions[extIndex]}`}
      alt={product.name}
      loading="lazy"
      onError={() => setExtIndex(extIndex + 1)}
    />
  );
}

// Avant l'ouverture, les commandes sont bloquées pour les visiteurs.
// Pour tester toi-même : ajoute ?test=ayd2026 à l'adresse du site (change ce code si tu veux).
const PREVIEW_CODE = 'ayd2026';

// ---------- Bandeau « Ouverture » : compte à rebours + liste d'attente ----------
// Date d'ouverture : 15 décembre 2026 à 00h00 (Abidjan = heure GMT). Mois : 0 = janvier ... 11 = décembre
const LAUNCH_DATE = Date.UTC(2026, 11, 15, 0, 0, 0);
const LAUNCH_LABEL = '15 décembre';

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
  .wl-box h3 { font-size: clamp(1.6rem, 5vw, 2.4rem); margin-bottom: 0.6rem; }
  .wl-box > p { color: #e9d8fd; max-width: 520px; margin: 0 auto 1.5rem; line-height: 1.5; }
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
      const msg = `Bonjour AYD.Cosmetics, je m'appelle ${name.trim()}. Prévenez-moi dès l'ouverture de la boutique (le ${LAUNCH_LABEL}).`;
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
        <p>Laissez votre numéro WhatsApp et soyez prévenu(e) dès l'ouverture de la boutique AYD.Cosmetics.</p>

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
            <input type="tel" placeholder="Votre numéro WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} />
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

export default function Home() {
  useMotion();
  const [cart, setCart] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerInfo, setCustomerInfo] = useState(emptyInfo);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tous');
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
    const matchFilter = activeFilter === 'Tous' || (productTags[p.id] || []).includes(activeFilter);
    const text = normalize([p.name, p.category, ...p.benefits].join(' '));
    const matchSearch = text.includes(normalize(searchTerm.trim()));
    return matchFilter && matchSearch;
  });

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

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) removeFromCart(id);
    else setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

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
          <a className="logo" href="#top" aria-label="AYD.Cosmetics, accueil">
            <img className="logo-img" src="/logo-light.png" alt="AYD.Cosmetics" />
            <span className="logo-sub">Aydan Cosmetics Soins capillaires &amp; soins de la peau</span>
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

      {/* Hero */}
      <section className="hero" id="top">
        <div className="hero-orbs" aria-hidden="true">
          <span className="hero-orb o1" />
          <span className="hero-orb o2" />
        </div>
        <div className="hero-inner">
          <img className="hero-logo" src="/logo-light.png" alt="AYD.Cosmetics" />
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

      {/* Réassurance */}
      <div className="trust">
        <div className="trust-item">
          <div className="trust-icon"><Leaf size={22} /></div>
          <div><strong>Huiles naturelles</strong><span>Et soins sélectionnés avec soin</span></div>
        </div>
        <div className="trust-item">
          <div className="trust-icon"><Smartphone size={22} /></div>
          <div><strong>Paiement Mobile Money &amp; en espèces</strong><span>Orange, Moov et Wave</span></div>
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
          <p>Associez plusieurs huiles et économisez sur votre commande.</p>
        </div>
        <div className="packs-grid">
          {packs.map((pack) => {
            const included = pack.items.map((id) => products.find((p) => p.id === id));
            const value = included.reduce((sum, p) => sum + p.price, 0);
            const saving = value - pack.price;
            return (
              <div className="pack-card" key={pack.id}>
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
                <div className="pack-foot">
                  <div>
                    {saving > 0 && <span className="pack-old">{formatF(value)}</span>}
                    <span className="price">{formatF(pack.price)}</span>
                  </div>
                  {ordersOpen ? (
                    <button className="btn btn-violet" style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}
                      onClick={() => addToCart({ id: pack.id, name: pack.name, price: pack.price, detail: pack.compo })}>
                      + Panier
                    </button>
                  ) : (
                    <button className="btn" disabled style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}>Bientôt</button>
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
          <p>Huiles naturelles et soins pour vos cheveux et votre peau. Cliquez sur le bouton WhatsApp si vous avez des préoccupations.</p>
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
              <div className="card-visual">
                <ProductImage product={product} />
              </div>
              <div className="card-body">
                <span className="tag">{product.category}</span>
                <h4>{product.name}</h4>
                <ul>
                  {product.benefits.slice(0, 3).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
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
            <p>Ajoutez vos produits préférés au panier.</p>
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
                      {item.detail && <p style={{ fontSize: '0.8rem', color: '#6b6080', marginTop: '0.15rem' }}>{item.detail}</p>}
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

      {/* Footer */}
      <footer className="footer">
        <img src="/logo-light.png" alt="AYD.Cosmetics" style={{ height: '90px', width: 'auto', display: 'block', margin: '0 auto 0.8rem' }} />
        <p>Soins capillaires &amp; soins de la peau par Aydan • CÔTE D'IVOIRE, Abidjan</p>
        <p>
          <a className="footer-link" href="mailto:aydancosmetics444@gmail.com">aydancosmetics444@gmail.com</a>
          {' • '}
          <a className="footer-link" href="tel:+2250152105101">0152105101</a>
        </p>
        <p>© {new Date().getFullYear()} {BRAND}. Tous droits réservés.</p>
      </footer>

      {/* Scripts d'animation (Lenis + GSAP + ScrollTrigger), chargés en bas de page */}
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" strategy="afterInteractive" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" strategy="afterInteractive" />
      <Script src="https://cdn.jsdelivr.net/npm/lenis@1.3.4/dist/lenis.min.js" strategy="afterInteractive" />
    </>
  );
}
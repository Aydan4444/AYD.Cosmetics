import React, { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Leaf, Truck, Smartphone, MessageCircle } from 'lucide-react';
import {
  BRAND, WHATSAPP_NUMBER, SHEET_URL, LAUNCH_LABEL,
  products, packs, featuredProductIds, formatPrice, getPackPricing,
} from '../lib/data';
import { useReveals, useIsoLayoutEffect, reducedMotion } from '../lib/motion';
import { MaskTitle, SectionHead } from '../components/ui';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';
import PackCard from '../components/PackCard';
import Waitlist from '../components/Waitlist';
import Faq from '../components/Faq';
import Diagnostic from '../components/Diagnostic';
import { ProductModal, PackModal } from '../components/Modals';

const marqueeItems = [
  'Huiles naturelles',
  'Cheveux & peau',
  'Livraison nationale',
  'Wave · Orange Money · Moov Money',
  'Pré-réservation sur WhatsApp',
  `Ouverture le ${LAUNCH_LABEL}`,
];

const byId = (id) => products.find((p) => p.id === id);
const heroProducts = [byId(7), byId(3), byId(2)].filter(Boolean);
const minPrice = Math.min(...products.map((p) => p.price));
const orderPack = packs[0];
const orderPricing = getPackPricing(orderPack);

// Arguments du scrollytelling (le visuel épinglé change avec l'étape active)
const storySteps = [
  {
    num: '01',
    label: 'Notre promesse',
    title: 'Des huiles naturelles, choisies avec soin',
    text: "Fenugrec, chébé, ricin, nila bleu, akpi… chaque huile est sélectionnée pour nourrir vos cheveux et votre peau, avec des ingrédients clairement indiqués sur chaque fiche.",
    href: '/produits',
    cta: 'Découvrir les produits',
    tiles: [5, 2, 7],
  },
  {
    num: '02',
    label: 'Vos routines',
    title: 'Des packs et des routines pensés pour vos besoins',
    text: "Anti-casse, teint unifié, hydratation : associez plusieurs soins, économisez sur votre commande et suivez la routine conseillée pour chaque pack.",
    href: '/packs',
    cta: 'Voir les packs',
    tiles: [3, 4, 9],
  },
  {
    num: '03',
    label: 'Simple et rapide',
    title: 'Réservez et commandez par WhatsApp',
    text: `Choisissez vos soins, envoyez votre message déjà rédigé, puis payez par Mobile Money ou en espèces à la livraison. Pré-réservations ouvertes avant le ${LAUNCH_LABEL}.`,
    href: '/#faq',
    cta: 'Lire la FAQ',
    tiles: null,
  },
];

export default function Home() {
  const root = useRef(null);
  const [story, setStory] = useState(0);
  const [product, setProduct] = useState(null);
  const [pack, setPack] = useState(null);

  // Révélations de titres (masque) et apparition en cascade des cartes
  useReveals(root);

  // Hero : entrée élégante SANS jamais passer par opacity 0 (visible dès le chargement)
  useIsoLayoutEffect(() => {
    if (reducedMotion() || !root.current) return undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('.hero h1 .mask-in', { yPercent: 110, duration: 1.15 })
        .from('[data-hero]', { y: 30, duration: 0.9, stagger: 0.1 }, '-=0.8')
        .from('.hv .photo', { scale: 0.86, clipPath: 'inset(14% 14% 14% 14% round 16px)', duration: 1.2, stagger: 0.12, clearProps: 'clipPath,transform' }, '-=1')
        .from('.hv-tag', { x: -24, duration: 0.8 }, '-=0.7');
    }, root);
    return () => ctx.revert();
  }, []);

  // Parallaxe du Hero + Scrollytelling (pin sur desktop uniquement)
  useEffect(() => {
    if (reducedMotion() || !root.current) return undefined;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(
        { full: '(min-width: 961px)', lite: '(max-width: 960px)' },
        (c) => {
          const { full } = c.conditions;

          // Parallaxe : plus léger sur mobile pour rester fluide
          gsap.utils.toArray('[data-speed]').forEach((el) => {
            const speed = parseFloat(el.dataset.speed) * (full ? 1 : 0.35);
            gsap.to(el, {
              y: -speed,
              ease: 'none',
              scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
            });
          });

          if (full) {
            // Visuel épinglé pendant que les arguments défilent à côté
            ScrollTrigger.create({
              trigger: '.story-pin',
              start: 'top top+=104',
              endTrigger: '.story-steps',
              end: 'bottom bottom-=96',
              pin: true,
              pinSpacing: false,
            });
            gsap.utils.toArray('.story-step').forEach((el, i) => {
              ScrollTrigger.create({
                trigger: el,
                start: 'top 60%',
                end: 'bottom 60%',
                onToggle: (self) => self.isActive && setStory(i),
              });
            });
          }
        }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  // Lien vers /#ouverture depuis une autre page : défilement vers l'ancre
  useEffect(() => {
    const id = window.location.hash.replace('#', '');
    if (!id) return undefined;
    const t = setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: -90, duration: 1.2 });
      else el.scrollIntoView();
    }, 500);
    return () => clearTimeout(t);
  }, []);

  const featured = featuredProductIds.map(byId).filter(Boolean);

  return (
    <div ref={root}>
      <Head>
        <title>{BRAND} | Soins capillaires et de la peau naturels</title>
        <meta
          name="description"
          content={`${BRAND}, spécialisé dans les soins capillaires et de la peau. Huiles naturelles et soins pour vos cheveux et votre peau.`}
        />
      </Head>

      {/* ---------- Hero (visible immédiatement) ---------- */}
      <section className="hero">
        <span className="hero-orb o1" aria-hidden="true" />
        <span className="hero-orb o2" aria-hidden="true" />
        <div className="hero-grid">
          <div>
            <span className="eyebrow" data-hero>{BRAND} · Cheveux &amp; peau</span>
            <MaskTitle as="h1" reveal={false}>
              Sublimez vos cheveux et votre peau, <em>naturellement</em>
            </MaskTitle>
            <p className="hero-text" data-hero>
              {BRAND} vous propose des huiles naturelles et une sélection de soins pour vos cheveux et votre peau.
            </p>
            <div className="hero-actions" data-hero>
              <Link href="/produits" className="btn btn-gold">Découvrir nos produits</Link>
              <Link href="/packs" className="btn btn-ghost">Voir les packs</Link>
              <a href="#diagnostic" className="btn btn-ghost">Trouver mon soin</a>
            </div>
          </div>

          <div className="hero-visual">
            {heroProducts.map((p, i) => (
              <div key={p.id} className={`hv v${i + 1} glass-dark`} data-speed={[50, 110, 80][i]}>
                <div className="photo">
                  <ProductImage product={p} />
                </div>
              </div>
            ))}
            <div className="hv-tag glass-dark" data-speed="30">
              <b>Dès {formatPrice(minPrice)}</b>
              {products.length} soins sélectionnés
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Bandeau défilant ---------- */}
      <div className="marquee" aria-label="Nos engagements">
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} style={{ display: 'flex' }} aria-hidden={dup === 1 ? 'true' : undefined}>
              {marqueeItems.map((t) => (
                <span className="marquee-item" key={`${dup}-${t}`}>{t}</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Réassurance ---------- */}
      <div className="container trust-wrap">
        <div className="trust">
          <div className="trust-item glass" data-reveal>
            <div className="trust-icon"><Leaf size={22} /></div>
            <div><strong>Huiles naturelles</strong><span>Et soins sélectionnés avec soin</span></div>
          </div>
          <div className="trust-item glass" data-reveal>
            <div className="trust-icon"><Smartphone size={22} /></div>
            <div><strong>Mobile Money &amp; espèces</strong><span>Wave, Orange Money, Moov Money</span></div>
          </div>
          <div className="trust-item glass" data-reveal>
            <div className="trust-icon"><Truck size={22} /></div>
            <div><strong>Livraison nationale</strong><span>Partout en Côte d'Ivoire</span></div>
          </div>
        </div>
      </div>

      {/* ---------- Compte à rebours + liste d'attente ---------- */}
      <Waitlist sheetUrl={SHEET_URL} whatsappNumber={WHATSAPP_NUMBER} />

      {/* ---------- Scrollytelling ---------- */}
      <section className="story on-dark">
        <div className="story-inner">
          <div className="story-pin glass-dark" aria-hidden="true">
            {storySteps.map((s, i) => (
              <div className={`story-panel ${story === i ? 'is-active' : ''}`} key={s.num}>
                <span className="story-num">{s.num}</span>
                {s.tiles ? (
                  <div className="story-tiles">
                    {s.tiles.map((id) => {
                      const p = byId(id);
                      return p ? (
                        <div className="photo" key={id}>
                          <ProductImage product={p} />
                        </div>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <div className="story-order">
                    <div className="so-head">
                      <span>Votre réservation</span>
                      <span className="so-chip">WhatsApp</span>
                    </div>
                    <div className="so-pack">
                      <strong>{orderPack.name}</strong>
                      <span>{orderPack.compo}</span>
                    </div>
                    <div className="so-price">
                      <span className="so-old">{formatPrice(orderPricing.value)}</span>
                      <span className="so-new">{formatPrice(orderPack.price)}</span>
                      <span className="so-save">Économie de {formatPrice(orderPricing.saving)}</span>
                    </div>
                    <dl className="so-rows">
                      <div><dt>Paiement</dt><dd>Wave · Orange Money · Moov Money · Espèces</dd></div>
                      <div><dt>Livraison</dt><dd>Partout en Côte d'Ivoire</dd></div>
                    </dl>
                    <div className="so-foot">Message prêt à envoyer ✓</div>
                  </div>
                )}
                <span className="story-label">{s.label}</span>
              </div>
            ))}
          </div>

          <div className="story-steps">
            {storySteps.map((s, i) => (
              <div className={`story-step ${story === i ? 'is-active' : ''}`} key={s.num}>
                <span className="mobile-num" aria-hidden="true">{s.num}</span>
                <span className="eyebrow"><b>{s.num}</b>{s.label}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <Link href={s.href} className="link-arrow">{s.cta} →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Packs ---------- */}
      <section className="section container" id="packs">
        <SectionHead
          num="02"
          label="Packs & routines"
          title="Nos Packs"
          intro="Associez plusieurs huiles et économisez sur votre commande. Cliquez sur un pack pour voir les détails."
          href="/packs"
          hrefLabel="Tous les packs"
        />
        <div className="packs-grid">
          {packs.map((p, i) => (
            <PackCard key={p.id} pack={p} index={i} onOpen={setPack} />
          ))}
        </div>
      </section>

      {/* ---------- Mini-diagnostic ---------- */}
      <section className="section container" id="diagnostic">
        <SectionHead
          num="03"
          label="Diagnostic"
          title="Quelle huile choisir ?"
          intro="Répondez à 3 questions rapides : nous vous recommandons le soin idéal de notre catalogue."
        />
        <Diagnostic />
      </section>

      {/* ---------- Produits ---------- */}
      <section className="section container" id="produits">
        <SectionHead
          num="04"
          label="Sélection"
          title="Nos soins favoris"
          intro="Huiles naturelles et soins pour vos cheveux et votre peau. Cliquez sur un produit pour voir les détails."
          href="/produits"
          hrefLabel="Tout le catalogue"
        />
        <div className="grid">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} onOpen={setProduct} />
          ))}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <Faq num="05" />

      {/* ---------- Appel à l'action ---------- */}
      <section className="section container">
        <div className="cta-box" data-reveal>
          <h2 className="serif">Une question sur nos soins ?</h2>
          <p>Écrivez-nous sur WhatsApp, nous vous conseillons le produit adapté à votre besoin.</p>
          <a className="btn btn-gold" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
            <MessageCircle size={18} />
            Discuter sur WhatsApp
          </a>
        </div>
      </section>

      {product && <ProductModal key={product.id} product={product} onClose={() => setProduct(null)} />}
      {pack && <PackModal key={pack.id} pack={pack} onClose={() => setPack(null)} />}
    </div>
  );
}
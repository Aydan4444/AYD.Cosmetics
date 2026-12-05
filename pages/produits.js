import React, { useState, useMemo, useRef, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Search, MessageCircle } from 'lucide-react';
import { BRAND, WHATSAPP_NUMBER, products, categoryFilters, needFilters, normalize } from '../lib/data';
import { useReveals, reducedMotion } from '../lib/motion';
import { MaskTitle } from '../components/ui';
import ProductCard from '../components/ProductCard';
import { ProductModal } from '../components/Modals';

export default function Produits() {
  const root = useRef(null);
  const gridRef = useRef(null);
  const firstRender = useRef(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tous');
  const [need, setNeed] = useState('');
  const [product, setProduct] = useState(null);

  useReveals(root);

  // Double filtrage (catégorie + besoin) + recherche instantanée sans accents
  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return products.filter((p) => {
      const matchCategory = category === 'Tous' || (p.tags || [p.category]).includes(category);
      const matchNeed = !need || (p.needs || []).includes(need);
      const text = normalize([p.name, p.category, p.badge, p.shortBenefit, ...(p.needs || []), ...p.benefits].join(' '));
      return matchCategory && matchNeed && text.includes(q);
    });
  }, [query, category, need]);

  // Nombre impair : la carte « conseil personnalisé » complète la dernière ligne
  const showAdvice = filtered.length > 0 && filtered.length % 2 === 1;
  const few = filtered.length + (showAdvice ? 1 : 0) < 3;
  const hasFilters = query.trim() !== '' || category !== 'Tous' || need !== '';

  // Réapparition fluide de la grille à chaque changement de filtre (jamais d'élément bloqué)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return undefined;
    }
    const grid = gridRef.current;
    if (!grid || reducedMotion()) return undefined;
    const kids = Array.from(grid.children);
    const tween = gsap.fromTo(
      kids,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.04, overwrite: true, clearProps: 'opacity,transform' }
    );
    const t = setTimeout(() => ScrollTrigger.refresh(), 650);
    return () => {
      tween.kill();
      clearTimeout(t);
      gsap.set(kids, { clearProps: 'opacity,transform' });
    };
  }, [query, category, need]);

  const reset = () => {
    setQuery('');
    setCategory('Tous');
    setNeed('');
  };

  return (
    <div ref={root}>
      <Head>
        <title>Produits | {BRAND}</title>
        <meta
          name="description"
          content={`Catalogue complet ${BRAND} : huiles naturelles et soins pour les cheveux, la peau et le corps. Filtrez par catégorie ou par besoin.`}
        />
      </Head>

      {/* ---------- En-tête éditorial compact ---------- */}
      <section className="page-head">
        <div className="container">
          <span className="eyebrow"><b>01</b>Catalogue</span>
          <MaskTitle as="h1" reveal={false}>
            Nos soins, <em>un par un</em>
          </MaskTitle>
          <p>Huiles naturelles et soins pour vos cheveux, votre peau et votre corps. Cliquez sur un produit pour voir les détails.</p>
          <div className="head-meta">
            <span className="pill"><b>{products.length}</b> soins disponibles</span>
            <Link href="/packs" className="pill">Voir les packs →</Link>
          </div>
        </div>
      </section>

      <div className="container">
        {/* ---------- Recherche + filtres ---------- */}
        <div className="toolbar glass">
          <div className="search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Rechercher un soin (ricin, shampooing, taches...)"
              aria-label="Rechercher un produit"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="filter-rows">
            <div className="filter-block">
              <small>Catégorie</small>
              <div className="chips">
                {categoryFilters.map((c) => (
                  <button key={c} type="button" className={`chip ${category === c ? 'active' : ''}`} aria-pressed={category === c} onClick={() => setCategory(c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="filter-block">
              <small>Besoin</small>
              <div className="chips">
                <button type="button" className={`chip ${need === '' ? 'active' : ''}`} aria-pressed={need === ''} onClick={() => setNeed('')}>
                  Tous
                </button>
                {needFilters.map((n) => (
                  <button key={n} type="button" className={`chip ${need === n ? 'active' : ''}`} aria-pressed={need === n} onClick={() => setNeed(need === n ? '' : n)}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="results-line" aria-live="polite">
          <span>{filtered.length} {filtered.length > 1 ? 'résultats' : 'résultat'}</span>
          {hasFilters && <button type="button" onClick={reset}>Réinitialiser les filtres</button>}
        </div>

        {/* ---------- Grille ---------- */}
        <div className={`grid ${few ? 'grid-few' : ''}`} ref={gridRef}>
          {filtered.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} onOpen={setProduct} />
          ))}

          {showAdvice && (
            <article className="card glass card-advice">
              <div className="card-advice-icon"><MessageCircle size={28} /></div>
              <h3 className="serif">Besoin d'un conseil personnalisé ?</h3>
              <p>Dites-nous votre besoin (chute, taches, peau sèche...) et nous vous aidons à choisir le soin adapté.</p>
              <a
                className="btn btn-wa"
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Bonjour ${BRAND}, j'aimerais un conseil pour choisir mon soin.`)}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} />
                Demander conseil sur WhatsApp
              </a>
            </article>
          )}
        </div>

        {filtered.length === 0 && (
          <div className="empty">
            <p>Aucun produit ne correspond à votre recherche.</p>
            <button type="button" className="btn btn-violet" onClick={reset}>Voir tous les produits</button>
          </div>
        )}
      </div>

      <div style={{ height: '1rem' }} />
      {product && <ProductModal key={product.id} product={product} onClose={() => setProduct(null)} />}
    </div>
  );
}
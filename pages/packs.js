import React, { useState, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Smartphone, Truck, MessageCircle } from 'lucide-react';
import { BRAND, WHATSAPP_NUMBER, packs, formatPrice, getPackPricing } from '../lib/data';
import { useReveals } from '../lib/motion';
import { MaskTitle } from '../components/ui';
import PackShowcase from '../components/PackShowcase';
import { PackModal } from '../components/Modals';

const maxSaving = Math.max(...packs.map((p) => getPackPricing(p).saving));

export default function Packs() {
  const root = useRef(null);
  const [pack, setPack] = useState(null);

  useReveals(root);

  return (
    <div ref={root}>
      <Head>
        <title>Packs & routines | {BRAND}</title>
        <meta
          name="description"
          content={`Les packs ${BRAND} : des huiles associées avec une routine conseillée, à prix réduit. Réservation sur WhatsApp.`}
        />
      </Head>

      {/* ---------- En-tête éditorial ---------- */}
      <section className="page-head">
        <div className="container">
          <span className="eyebrow"><b>02</b>Packs &amp; routines</span>
          <MaskTitle as="h1" reveal={false}>
            Nos packs, <em>une routine complète</em>
          </MaskTitle>
          <p>Associez plusieurs huiles, suivez la routine conseillée et économisez sur votre commande.</p>
          <div className="head-meta">
            <span className="pill"><b>{packs.length}</b> packs</span>
            {maxSaving > 0 && <span className="pill">Jusqu'à <b>{formatPrice(maxSaving)}</b> d'économie</span>}
            <Link href="/produits" className="pill">Voir tous les produits →</Link>
          </div>
        </div>
      </section>

      {/* ---------- Les 3 packs ---------- */}
      <div className="container">
        <div className="ps-list">
          {packs.map((p, i) => (
            <PackShowcase key={p.id} pack={p} index={i} onOpen={setPack} />
          ))}
        </div>
      </div>

      {/* ---------- Réassurance ---------- */}
      <section className="section container">
        <div className="reassure">
          <div className="reassure-item glass" data-reveal>
            <div className="trust-icon"><Smartphone size={22} /></div>
            <div>
              <strong>Paiement simple</strong>
              <span>Wave · Orange Money · Moov Money · Espèces à la livraison</span>
            </div>
          </div>
          <div className="reassure-item glass" data-reveal>
            <div className="trust-icon"><Truck size={22} /></div>
            <div>
              <strong>Livraison partout en Côte d'Ivoire</strong>
              <span>Abidjan et intérieur du pays, frais confirmés avant l'envoi.</span>
            </div>
          </div>
          <div className="reassure-item glass" data-reveal>
            <div className="trust-icon"><MessageCircle size={22} /></div>
            <div>
              <strong>Conseil sur WhatsApp</strong>
              <span>Un doute sur le pack adapté ? Nous vous guidons.</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Appel à l'action ---------- */}
      <section className="section container">
        <div className="cta-box" data-reveal>
          <h2 className="serif">Un pack sur mesure ?</h2>
          <p>Dites-nous votre besoin, nous composons la routine qui vous convient.</p>
          <a className="btn btn-gold" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
            <MessageCircle size={18} />
            Discuter sur WhatsApp
          </a>
        </div>
      </section>

      {pack && <PackModal key={pack.id} pack={pack} onClose={() => setPack(null)} />}
    </div>
  );
}
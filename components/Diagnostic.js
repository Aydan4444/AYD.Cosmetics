import React, { useMemo, useState, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import ProductImage from './ProductImage';
import StockBadge from './StockBadge';
import AddToCartButton from './AddToCartButton';
import { useCart } from './CartProvider';
import { formatPrice, getPackPricing } from '../lib/data';
import { questions, recommend, labelOf } from '../lib/diagnostic';

export default function Diagnostic() {
  const { stockMap, getStockLimit } = useCart();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  const result = useMemo(() => (finished ? recommend(answers, stockMap) : null), [finished, answers, stockMap]);

  // La hauteur du bloc change : on recalcule les animations de défilement situées plus bas
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const t = setTimeout(() => ScrollTrigger.refresh(), 450);
    return () => clearTimeout(t);
  }, [step, finished]);

  const choose = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (step < questions.length - 1) setStep(step + 1);
    else setFinished(true);
  };

  const restart = () => {
    setAnswers({});
    setStep(0);
    setFinished(false);
  };

  const q = questions[step];
  const recap = questions.map((item) => labelOf(item.id, answers[item.id])).filter(Boolean);

  return (
    <div className="dx" data-reveal>
      <div className="dx-top">
        <div className="dx-dots" aria-hidden="true">
          {questions.map((item, i) => (
            <span key={item.id} className={`dx-dot ${finished || i <= step ? 'on' : ''}`} />
          ))}
        </div>
        <span className="dx-count">{finished ? 'Votre recommandation' : `Question ${step + 1} sur ${questions.length}`}</span>
      </div>

      {!finished && (
        <div className="dx-q" key={step}>
          <h3 className="serif">{q.title}</h3>
          <div className={`dx-options ${q.options.length === 2 ? 'two' : ''}`}>
            {q.options.map((o) => (
              <button
                key={o.value}
                type="button"
                className={`dx-opt ${answers[q.id] === o.value ? 'sel' : ''}`}
                onClick={() => choose(q.id, o.value)}
              >
                <b>{o.label}</b>
                {o.hint && <small>{o.hint}</small>}
              </button>
            ))}
          </div>
          {step > 0 && (
            <button type="button" className="dx-back" onClick={() => setStep(step - 1)}>← Retour</button>
          )}
        </div>
      )}

      {finished && result && (
        <div className="dx-result" key="result">
          <div className="dx-recap">
            {recap.map((label) => (
              <span className="dx-chip" key={label}>{label}</span>
            ))}
          </div>

          {result.kind === 'none' && (
            <div className="dx-none">
              <h3 className="serif">Nos soins sont momentanément épuisés</h3>
              <p>Écrivez-nous sur WhatsApp, nous vous prévenons dès le retour en stock.</p>
              <button type="button" className="btn btn-ghost" onClick={restart}>
                <RotateCcw size={16} />
                Refaire le test
              </button>
            </div>
          )}

          {result.kind === 'product' && (() => {
            const p = result.product;
            const s = stockMap[p.id];
            return (
              <div className="dx-card">
                <div className="dx-media">
                  <div className="photo"><ProductImage product={p} /></div>
                </div>
                <div className="dx-info">
                  <span className="dx-cat"><Sparkles size={14} /> {result.packUnavailable ? "Le pack idéal est momentanément indisponible, voici le meilleur soin à l'unité" : 'Notre recommandation pour vous'}</span>
                  <h3 className="serif">{p.name}</h3>
                  <div className="dx-meta">
                    <span className="dx-price">{formatPrice(p.price)}</span>
                    {p.volume && <span className="dx-vol">{p.volume}</span>}
                  </div>
                  <p className="dx-benefit">{p.benefits[0]}. {p.shortBenefit}</p>
                  <div className="dx-stock"><StockBadge stock={typeof s === 'number' ? s : null} /></div>
                  <div className="dx-actions">
                    <AddToCartButton type="product" id={p.id} className="btn btn-gold" />
                    <button type="button" className="btn btn-ghost" onClick={restart}>
                      <RotateCcw size={16} />
                      Refaire le test
                    </button>
                  </div>
                  <Link href="/produits" className="dx-link">Voir tout le catalogue →</Link>
                </div>
              </div>
            );
          })()}

          {result.kind === 'pack' && (() => {
            const pack = result.pack;
            const { included, value, saving } = getPackPricing(pack);
            const limit = getStockLimit('pack', pack.id);
            return (
              <div className="dx-card">
                <div className="dx-media">
                  <div className="dx-thumbs">
                    {included.map((p) => (
                      <div className="photo" key={p.id} title={p.name}><ProductImage product={p} /></div>
                    ))}
                  </div>
                </div>
                <div className="dx-info">
                  <span className="dx-cat"><Sparkles size={14} /> Routine complète recommandée</span>
                  <h3 className="serif">{pack.name}</h3>
                  <p className="dx-compo">{pack.compo}</p>
                  <div className="dx-meta">
                    {saving > 0 && <span className="dx-old">{formatPrice(value)}</span>}
                    <span className="dx-price">{formatPrice(pack.price)}</span>
                    {saving > 0 && <span className="dx-save">Économie de {formatPrice(saving)}</span>}
                  </div>
                  <p className="dx-benefit">{pack.tagline}</p>
                  <div className="dx-stock"><StockBadge stock={Number.isFinite(limit) ? limit : null} /></div>
                  <div className="dx-actions">
                    <AddToCartButton type="pack" id={pack.id} className="btn btn-gold" />
                    <button type="button" className="btn btn-ghost" onClick={restart}>
                      <RotateCcw size={16} />
                      Refaire le test
                    </button>
                  </div>
                  <Link href="/packs" className="dx-link">Voir tous les packs →</Link>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
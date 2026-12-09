import { products, packs, featuredProductIds, getPackPricing } from './data';

// ============================================================================
// 🔧 Mini-diagnostic « Quelle huile choisir ? »
// Tout est modifiable ici : textes des questions, correspondances et pondérations.
// ============================================================================
export const questions = [
  {
    id: 'priority',
    title: 'Quelle est votre priorité ?',
    options: [
      { value: 'pousse', label: 'Pousse & densité', hint: 'Des cheveux plus fournis, des bords qui repoussent' },
      { value: 'anticasse', label: 'Anti-casse & longueur', hint: 'Moins de casse, plus de longueur' },
      { value: 'teint', label: 'Teint unifié & éclat', hint: 'Taches, teint terne' },
      { value: 'hydra', label: 'Hydratation douce', hint: 'Peau ou cheveux secs' },
    ],
  },
  {
    id: 'zone',
    title: 'Quelle zone souhaitez-vous soigner ?',
    options: [
      { value: 'cheveux', label: 'Cheveux', hint: 'Cuir chevelu, longueurs, pointes' },
      { value: 'peau', label: 'Peau & visage', hint: 'Visage, lèvres, peau du quotidien' },
      { value: 'corps', label: 'Corps complet', hint: 'Soin de tout le corps' },
    ],
  },
  {
    id: 'mode',
    title: 'Quelle est votre préférence ?',
    options: [
      { value: 'unite', label: "Soin ciblé à l'unité", hint: 'Un seul produit, simple et rapide' },
      { value: 'pack', label: 'Routine complète en Pack économique', hint: 'Plusieurs soins associés à prix réduit' },
    ],
  },
];

// Priorité → besoin du catalogue (champ « needs » des produits)
export const NEED_BY_PRIORITY = {
  pousse: 'Pousse & Anti-casse',
  anticasse: 'Pousse & Anti-casse',
  teint: 'Taches & Éclat',
  hydra: 'Hydratation',
};

// Zone → étiquette du catalogue (champ « tags » des produits)
export const TAG_BY_ZONE = { cheveux: 'Cheveux', peau: 'Peau', corps: 'Corps' };

// Priorité → pack recommandé (id d'un pack de lib/data.js)
export const PACK_BY_PRIORITY = {
  pousse: 'pack-1',
  anticasse: 'pack-1',
  teint: 'pack-2',
  hydra: 'pack-3',
};

// Petits bonus pour départager les produits (id du produit : points)
const BOOST = {
  pousse: { 2: 2, 7: 2 },
  anticasse: { 5: 3, 2: 1 },
  teint: { 3: 2, 9: 1 },
  hydra: { 1: 1, 16: 1, 17: 1 },
};

export const labelOf = (questionId, value) => {
  const q = questions.find((item) => item.id === questionId);
  const o = q && q.options.find((opt) => opt.value === value);
  return o ? o.label : '';
};

const isInStock = (stockMap, id) => !(typeof stockMap[id] === 'number' && stockMap[id] <= 0);

// Renvoie { kind: 'product', product } | { kind: 'pack', pack } | { kind: 'none' }
export function recommend(answers, stockMap) {
  const need = NEED_BY_PRIORITY[answers.priority];
  const tag = TAG_BY_ZONE[answers.zone];
  const boost = BOOST[answers.priority] || {};

  const scored = products
    .filter((p) => isInStock(stockMap, p.id))
    .map((p) => {
      let score = 0;
      if ((p.needs || []).includes(need)) score += 3;
      if ((p.tags || [p.category]).includes(tag)) score += 2;
      if (p.category === tag) score += 1;
      score += boost[p.id] || 0;
      const featuredIndex = featuredProductIds.indexOf(p.id);
      const tiebreak = featuredIndex === -1 ? 0 : (10 - featuredIndex) * 0.01;
      return { product: p, score, tiebreak };
    })
    .sort((a, b) => b.score - a.score || b.tiebreak - a.tiebreak || a.product.id - b.product.id);

  const bestProduct = scored.length ? scored[0].product : null;

  if (answers.mode === 'pack') {
    const pack = packs.find((p) => p.id === PACK_BY_PRIORITY[answers.priority]);
    if (pack) {
      const { included } = getPackPricing(pack);
      if (included.every((p) => isInStock(stockMap, p.id))) return { kind: 'pack', pack };
    }
    if (bestProduct) return { kind: 'product', product: bestProduct, packUnavailable: true };
    return { kind: 'none' };
  }

  if (bestProduct) return { kind: 'product', product: bestProduct };
  return { kind: 'none' };
}
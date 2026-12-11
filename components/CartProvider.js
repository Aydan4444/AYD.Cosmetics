import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useStock } from './StockProvider';
import { products, packs, getPackPricing } from '../lib/data';
import { deliveryZones, MAX_QTY_PER_LINE, CART_STORAGE_KEY, ZONE_STORAGE_KEY } from '../lib/config';
import { captureRef, getRef } from '../lib/ref';

const CartContext = createContext(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans <CartProvider>');
  return ctx;
}

const productById = (id) => products.find((p) => p.id === id);
const packById = (id) => packs.find((p) => p.id === id);
const idsOf = (type, id) => {
  if (type === 'pack') {
    const pack = packById(id);
    return pack ? pack.items : [];
  }
  return [id];
};

// Stock de tous les produits : { id: nombre | null }. La liste des produits est fixe,
// donc le nombre d'appels de hooks ne change jamais d'un rendu à l'autre.
function useStockSnapshot() {
  const values = [];
  /* eslint-disable react-hooks/rules-of-hooks */
  for (let i = 0; i < products.length; i += 1) values.push(useStock(products[i].id));
  /* eslint-enable react-hooks/rules-of-hooks */
  const key = values.map((v) => (v === null ? 'x' : v)).join(',');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => {
    const map = {};
    products.forEach((p, i) => {
      map[p.id] = values[i];
    });
    return map;
  }, [key]);
}

// Quantité de chaque produit déjà « réservée » par le panier (les packs comptent chacun de leurs soins)
function demandOf(items) {
  const demand = {};
  items.forEach((it) => {
    idsOf(it.type, it.id).forEach((pid) => {
      demand[pid] = (demand[pid] || 0) + it.qty;
    });
  });
  return demand;
}

// Nombre d'unités encore ajoutables selon le stock (Infinity si le stock est inconnu)
function remainingFor(type, id, items, stockMap) {
  const demand = demandOf(items);
  let remaining = Infinity;
  idsOf(type, id).forEach((pid) => {
    const s = stockMap[pid];
    if (typeof s === 'number') remaining = Math.min(remaining, s - (demand[pid] || 0));
  });
  return remaining;
}

// Stock total disponible pour un produit ou un pack (Infinity si inconnu)
function stockLimitFor(type, id, stockMap) {
  let limit = Infinity;
  idsOf(type, id).forEach((pid) => {
    const s = stockMap[pid];
    if (typeof s === 'number') limit = Math.min(limit, s);
  });
  return limit;
}

const nameOf = (type, id) => {
  const item = type === 'pack' ? packById(id) : productById(id);
  return item ? item.name : '';
};

// Lecture sécurisée du panier enregistré
function sanitizeItems(raw) {
  const clean = [];
  if (!Array.isArray(raw)) return clean;
  raw.forEach((it) => {
    if (!it) return;
    const type = it.type === 'pack' ? 'pack' : 'product';
    const id = type === 'pack' ? String(it.id) : Number(it.id);
    const exists = type === 'pack' ? packById(id) : productById(id);
    const qty = Math.floor(Number(it.qty));
    if (exists && qty > 0 && !clean.some((c) => c.type === type && c.id === id)) {
      clean.push({ type, id, qty: Math.min(qty, MAX_QTY_PER_LINE) });
    }
  });
  return clean;
}

export function CartProvider({ children }) {
  const stockMap = useStockSnapshot();
  const stockRef = useRef(stockMap);
  stockRef.current = stockMap;

  const [items, setItems] = useState([]);
  const itemsRef = useRef([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [zoneId, setZoneIdState] = useState('');
  const [toast, setToast] = useState(null);
  const [notice, setNotice] = useState('');
  const toastTimer = useRef(null);

  const commit = useCallback((next) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  const showToast = useCallback((message, tone) => {
    setToast({ id: Date.now(), message, tone: tone || 'ok' });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  // Chargement : suivi ?ref=, panier et zone enregistrés
  useEffect(() => {
    captureRef();
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) commit(sanitizeItems(JSON.parse(raw)));
      const z = localStorage.getItem(ZONE_STORAGE_KEY);
      if (z && deliveryZones.some((d) => d.id === z)) setZoneIdState(z);
    } catch (e) {
      /* localStorage indisponible ou panier illisible : on repart d'un panier vide */
    }
    setHydrated(true);
    return () => clearTimeout(toastTimer.current);
  }, [commit]);

  // Sauvegarde automatique
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      /* ignore */
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (zoneId) localStorage.setItem(ZONE_STORAGE_KEY, zoneId);
      else localStorage.removeItem(ZONE_STORAGE_KEY);
    } catch (e) {
      /* ignore */
    }
  }, [zoneId, hydrated]);

  // Le stock du Google Sheet peut baisser : on ajuste le panier pour ne jamais dépasser le stock réel
  useEffect(() => {
    if (!hydrated) return;
    const current = itemsRef.current;
    const demand = {};
    const next = [];
    let changed = false;
    current.forEach((it) => {
      const ids = idsOf(it.type, it.id);
      let allowed = Math.min(MAX_QTY_PER_LINE, it.qty);
      ids.forEach((pid) => {
        const s = stockMap[pid];
        if (typeof s === 'number') allowed = Math.min(allowed, s - (demand[pid] || 0));
      });
      allowed = Math.max(0, allowed);
      if (allowed !== it.qty) changed = true;
      if (allowed > 0) {
        next.push({ ...it, qty: allowed });
        ids.forEach((pid) => {
          demand[pid] = (demand[pid] || 0) + allowed;
        });
      }
    });
    if (changed) {
      commit(next);
      setNotice('La disponibilité a changé : certaines quantités de votre panier ont été ajustées.');
    }
  }, [stockMap, hydrated, commit]);

  const addToCart = useCallback(
    (type, id, qty = 1) => {
      const current = itemsRef.current;
      const sm = stockRef.current;
      if (stockLimitFor(type, id, sm) <= 0) {
        showToast('Ce produit est en rupture de stock.', 'warn');
        return { ok: false, reason: 'soldout' };
      }
      const existing = current.find((it) => it.type === type && it.id === id);
      const inLine = existing ? existing.qty : 0;
      const room = Math.min(MAX_QTY_PER_LINE - inLine, remainingFor(type, id, current, sm));
      if (room <= 0) {
        showToast('Quantité maximale atteinte pour cet article.', 'warn');
        return { ok: false, reason: 'max' };
      }
      const wanted = Math.max(1, Math.floor(qty));
      const add = Math.min(wanted, room);
      const next = existing
        ? current.map((it) => (it === existing ? { ...it, qty: it.qty + add } : it))
        : [...current, { type, id, qty: add }];
      commit(next);
      if (add < wanted) {
        showToast('Quantité maximale atteinte : ajout limité à la disponibilité.', 'warn');
      } else {
        showToast(`✓ Ajouté au panier : ${nameOf(type, id)}`, 'ok');
      }
      return { ok: true, added: add, limited: add < wanted };
    },
    [commit, showToast]
  );

  const updateQty = useCallback(
    (type, id, qty) => {
      const current = itemsRef.current;
      const existing = current.find((it) => it.type === type && it.id === id);
      if (!existing) return;
      if (qty <= 0) {
        commit(current.filter((it) => it !== existing));
        return;
      }
      const room = Math.max(0, Math.min(MAX_QTY_PER_LINE - existing.qty, remainingFor(type, id, current, stockRef.current)));
      const target = Math.min(qty, existing.qty + room);
      if (target === existing.qty) {
        if (qty > existing.qty) showToast('Quantité maximale atteinte pour cet article.', 'warn');
        return;
      }
      commit(current.map((it) => (it === existing ? { ...it, qty: target } : it)));
    },
    [commit, showToast]
  );

  const removeItem = useCallback(
    (type, id) => {
      commit(itemsRef.current.filter((it) => !(it.type === type && it.id === id)));
    },
    [commit]
  );

  const clearCart = useCallback(() => commit([]), [commit]);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const dismissNotice = useCallback(() => setNotice(''), []);
  const setZoneId = useCallback((value) => {
    setZoneIdState(deliveryZones.some((d) => d.id === value) ? value : '');
  }, []);

  const getInCart = useCallback(
    (type, id) => {
      const it = items.find((x) => x.type === type && x.id === id);
      return it ? it.qty : 0;
    },
    [items]
  );
  const getRemaining = useCallback((type, id) => remainingFor(type, id, items, stockMap), [items, stockMap]);
  const getStockLimit = useCallback((type, id) => stockLimitFor(type, id, stockMap), [stockMap]);

  // Lignes enrichies (nom, prix, quantité maximale autorisée par le stock : usage interne, jamais affichée)
  const lines = useMemo(() => {
    const out = [];
    items.forEach((it) => {
      const remaining = remainingFor(it.type, it.id, items, stockMap);
      const max = Math.max(0, Math.min(MAX_QTY_PER_LINE, it.qty + remaining));
      if (it.type === 'pack') {
        const pack = packById(it.id);
        if (!pack) return;
        out.push({
          key: `pack:${it.id}`, type: 'pack', id: it.id, qty: it.qty, max,
          name: pack.name, detail: pack.compo, unitPrice: pack.price, thumbs: getPackPricing(pack).included,
        });
      } else {
        const p = productById(it.id);
        if (!p) return;
        out.push({
          key: `product:${it.id}`, type: 'product', id: it.id, qty: it.qty, max,
          name: p.name, detail: p.volume || '', unitPrice: p.price, thumbs: [p],
        });
      }
    });
    return out;
  }, [items, stockMap]);

  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
  const zone = deliveryZones.find((z) => z.id === zoneId) || null;
  const deliveryFee = zone && typeof zone.fee === 'number' ? zone.fee : 0;
  const feeToConfirm = !!zone && zone.fee === null;
  const total = subtotal + deliveryFee;

  const value = {
    lines, count, subtotal, stockMap,
    isOpen, openCart, closeCart,
    addToCart, updateQty, removeItem, clearCart,
    getInCart, getRemaining, getStockLimit,
    zoneId, setZoneId, zone, deliveryFee, feeToConfirm, total,
    toast, notice, dismissNotice, getRef,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
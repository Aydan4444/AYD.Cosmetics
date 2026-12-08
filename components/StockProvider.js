import React, { createContext, useContext, useEffect, useState } from 'react';
import { STOCK_CSV_URL } from '../lib/data';

// ---------------------------------------------------------------------------
// Lecture du stock dans le Google Sheet publié (CSV), 100 % côté navigateur :
// compatible avec l'export statique (output: 'export') de Cloudflare Pages.
// En cas d'erreur réseau, le site s'affiche normalement, sans badge de stock.
// ---------------------------------------------------------------------------

// Lecteur CSV : gère les guillemets, les retours à la ligne et la virgule ou le point-virgule
function parseCSV(text) {
  const clean = String(text).replace(/^\uFEFF/, '');
  const firstLine = clean.split(/\r?\n/)[0] || '';
  const delim = firstLine.indexOf(',') === -1 && firstLine.indexOf(';') !== -1 ? ';' : ',';
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < clean.length; i += 1) {
    const c = clean[i];
    if (quoted) {
      if (c === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === delim) {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && clean[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += c;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// Transforme le CSV en { id: stock } (colonnes repérées par leur nom : id, nom, stock)
export function parseStock(text) {
  const rows = parseCSV(text).filter((r) => r.some((c) => String(c).trim() !== ''));
  if (!rows.length) return {};
  const head = rows[0].map((h) => String(h).trim().toLowerCase());
  let iId = head.indexOf('id');
  let iStock = head.indexOf('stock');
  let start = 1;
  if (iId === -1 || iStock === -1) {
    iId = 0;
    iStock = 2;
    start = Number.isNaN(parseInt(rows[0][0], 10)) ? 1 : 0;
  }
  const map = {};
  for (let r = start; r < rows.length; r += 1) {
    const id = parseInt(String(rows[r][iId] || '').replace(/\s/g, ''), 10);
    const stock = parseInt(String(rows[r][iStock] || '').replace(/\s/g, ''), 10);
    if (!Number.isNaN(id) && !Number.isNaN(stock)) map[id] = Math.max(0, stock);
  }
  return map;
}

const StockContext = createContext({ stock: {}, status: 'idle' });

export function StockProvider({ children }) {
  const [state, setState] = useState({ stock: {}, status: 'idle' });

  useEffect(() => {
    if (!STOCK_CSV_URL) return undefined;
    let cancelled = false;
    let lastLoad = 0;
    let controller = null;

    const load = async () => {
      if (controller) controller.abort();
      controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeout = setTimeout(() => controller && controller.abort(), 9000);
      try {
        // Le lien contient déjà « ? » : le paramètre anti-cache s'ajoute avec « & »
        const url = `${STOCK_CSV_URL}${STOCK_CSV_URL.indexOf('?') === -1 ? '?' : '&'}t=${Date.now()}`;
        const res = await fetch(url, { cache: 'no-store', signal: controller ? controller.signal : undefined });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (/^\s*<(!doctype|html)/i.test(text)) throw new Error('Réponse HTML au lieu du CSV');
        const map = parseStock(text);
        lastLoad = Date.now();
        if (!cancelled) setState({ stock: map, status: 'ok' });
      } catch (e) {
        // Coupure réseau ou Sheet inaccessible : on garde le dernier stock connu (ou rien)
        if (!cancelled) setState((prev) => ({ stock: prev.stock, status: prev.status === 'ok' ? 'ok' : 'error' }));
      } finally {
        clearTimeout(timeout);
      }
    };

    load();

    // Rafraîchissement quand le visiteur revient sur l'onglet (au plus 1 fois par minute)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastLoad > 60000) load();
    };
    document.addEventListener('visibilitychange', onVisible);
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 120000);

    return () => {
      cancelled = true;
      if (controller) controller.abort();
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(interval);
    };
  }, []);

  return <StockContext.Provider value={state}>{children}</StockContext.Provider>;
}

// Stock d'un produit : un nombre, ou null si inconnu (chargement, erreur, produit absent du Sheet)
export function useStock(id) {
  const { stock } = useContext(StockContext);
  const v = stock[id];
  return typeof v === 'number' ? v : null;
}
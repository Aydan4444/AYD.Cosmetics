import { REF_QUERY_PARAM, REF_STORAGE_KEYS } from './config';

// Nettoie la valeur (pas de retour à la ligne, longueur limitée)
const clean = (value) => String(value || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 60);

// Enregistre ?ref=... dans sessionStorage (à appeler une fois au chargement du site)
export function captureRef() {
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = clean(params.get(REF_QUERY_PARAM));
    if (ref) sessionStorage.setItem(REF_STORAGE_KEYS[0], ref);
  } catch (e) {
    /* sessionStorage indisponible : on ignore */
  }
}

// Lit la boutique partenaire enregistrée ('' si aucune)
export function getRef() {
  try {
    for (let i = 0; i < REF_STORAGE_KEYS.length; i += 1) {
      const value = clean(sessionStorage.getItem(REF_STORAGE_KEYS[i]));
      if (value) return value;
    }
  } catch (e) {
    /* ignore */
  }
  return '';
}
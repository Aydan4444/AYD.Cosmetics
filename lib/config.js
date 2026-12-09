// ============================================================================
// 🔧 CONFIG DU PANIER ET DE LA LIVRAISON
// Modifie les tarifs ICI : rien d'autre à changer dans le code.
//  - fee : frais en FCFA
//  - fee: null = tarif à confirmer sur WhatsApp (compté 0 F dans le total)
//  - group : titre du groupe dans la liste déroulante
// ============================================================================
export const deliveryZones = [
  { id: 'abobo', name: 'Abobo', fee: 2000, group: 'Abidjan et environs' },
  { id: 'adjame', name: 'Adjamé', fee: 1500, group: 'Abidjan et environs' },
  { id: 'anyama', name: 'Anyama', fee: 2500, group: 'Abidjan et environs' },
  { id: 'attecoube', name: 'Attécoubé', fee: 1500, group: 'Abidjan et environs' },
  { id: 'bingerville', name: 'Bingerville', fee: 2500, group: 'Abidjan et environs' },
  { id: 'cocody', name: 'Cocody', fee: 2000, group: 'Abidjan et environs' },
  { id: 'koumassi', name: 'Koumassi', fee: 2500, group: 'Abidjan et environs' },
  { id: 'marcory', name: 'Marcory', fee: 2000, group: 'Abidjan et environs' },
  { id: 'plateau', name: 'Plateau', fee: 1500, group: 'Abidjan et environs' },
  { id: 'port-bouet', name: 'Port-Bouët', fee: 2500, group: 'Abidjan et environs' },
  { id: 'songon', name: 'Songon', fee: 2500, group: 'Abidjan et environs' },
  { id: 'treichville', name: 'Treichville', fee: 2000, group: 'Abidjan et environs' },
  { id: 'yopougon', name: 'Yopougon', fee: 1500, group: 'Abidjan et environs' },
  { id: 'interieur', name: 'Intérieur du pays', fee: null, group: 'Hors Abidjan' },
];

// Quantité maximale d'une même ligne du panier
export const MAX_QTY_PER_LINE = 20;

// Clés de stockage navigateur
export const CART_STORAGE_KEY = 'ayd-cart-v1';
export const ZONE_STORAGE_KEY = 'ayd-zone-v1';

// Suivi ?ref= : le paramètre d'URL, et les clés sessionStorage lues dans l'ordre.
// La première clé est celle où ce code écrit. Si ton ancien suivi utilise une autre clé, ajoute-la dans la liste.
export const REF_QUERY_PARAM = 'ref';
export const REF_STORAGE_KEYS = ['ayd_ref', 'ref', 'ayd-ref', 'boutique_ref'];
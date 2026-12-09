import { BRAND } from './data';

// 12 500 FCFA (espaces normaux, lisibles dans WhatsApp)
export const fcfa = (n) => `${Number(n).toLocaleString('fr-FR')} FCFA`.replace(/[\u202f\u00a0]/g, ' ');

// Message WhatsApp structuré pour toute la commande
export function buildOrderMessage({ lines, zone, subtotal, deliveryFee, total, reserve, ref }) {
  const out = [];
  out.push(`Bonjour ${BRAND}, je souhaite ${reserve ? 'réserver' : 'commander'} :`);
  out.push('');
  out.push('*Ma commande*');
  lines.forEach((l, i) => {
    const detail = l.detail ? ` (${l.detail})` : '';
    out.push(`${i + 1}. ${l.name}${detail} x${l.qty} — ${fcfa(l.unitPrice * l.qty)}`);
  });
  out.push('');
  out.push(`Sous-total : ${fcfa(subtotal)}`);

  if (zone && typeof zone.fee === 'number') {
    out.push(`Livraison (${zone.name}) : ${fcfa(deliveryFee)}`);
    out.push(`*Total à payer : ${fcfa(total)}*`);
  } else if (zone) {
    out.push(`Livraison (${zone.name}) : frais d'expédition à confirmer`);
    out.push(`*Total produits : ${fcfa(total)}* (hors frais d'expédition)`);
  } else {
    out.push(`*Total : ${fcfa(total)}*`);
  }

  if (zone) {
    out.push('');
    out.push(`Zone de livraison : ${zone.name}`);
  }
  if (ref) out.push(`Boutique partenaire : ${ref}`);
  return out.join('\n');
}
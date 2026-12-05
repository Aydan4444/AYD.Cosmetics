import React, { useState, useEffect } from 'react';
import { BRAND, LAUNCH_DATE, LAUNCH_LABEL } from '../lib/data';

// ---------- Bandeau « Ouverture » : compte à rebours + liste d'attente ----------
function getTimeLeft() {
  const diff = LAUNCH_DATE - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}



export default function WaitlistBanner({ sheetUrl = '', whatsappNumber = '' }) {
  const [timeLeft, setTimeLeft] = useState(undefined);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setTimeLeft(getTimeLeft());
    const timer = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    try {
      if (localStorage.getItem('ayd-waitlist') === 'ok') setDone(true);
    } catch (e) {}
    return () => clearInterval(timer);
  }, []);

  // Avant le chargement, ou après la date d'ouverture : le bandeau disparaît tout seul
  if (!timeLeft) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (honeypot) return; // robot : on ignore
    const digits = phone.replace(/\D/g, '');
    if (!name.trim()) {
      alert('Veuillez indiquer votre prénom.');
      return;
    }
    if (digits.length < 8 || digits.length > 15) {
      alert('Votre numéro WhatsApp semble incorrect.');
      return;
    }

    if (sheetUrl) {
      try {
        fetch(sheetUrl, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ type: 'waitlist', name: name.trim(), phone: phone.trim(), source: 'site' }),
        }).catch(() => {});
      } catch (err) {}
    } else if (whatsappNumber) {
      const msg = `Bonjour ${BRAND}, je m'appelle ${name.trim()}. Prévenez-moi dès l'ouverture de la boutique (le ${LAUNCH_LABEL}).`;
      window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
    }

    try {
      localStorage.setItem('ayd-waitlist', 'ok');
    } catch (err) {}
    setDone(true);
  };

  const units = [
    ['Jours', timeLeft.days],
    ['Heures', timeLeft.hours],
    ['Min', timeLeft.minutes],
    ['Sec', timeLeft.seconds],
  ];

  return (
    <section className="wl" id="ouverture">
      <div className="wl-box">
        <span className="wl-eyebrow">Bientôt disponible</span>
        <h3 className="serif">Ouverture le {LAUNCH_LABEL}</h3>
        <span className="wl-perk">⭐ Accès prioritaire dès l'ouverture le {LAUNCH_LABEL}</span>
        <p className="wl-lead">Laissez votre numéro WhatsApp et soyez prévenu(e) dès l'ouverture de la boutique {BRAND}.</p>

        <div className="wl-count" aria-label="Compte à rebours avant l'ouverture">
          {units.map(([label, value]) => (
            <div className="wl-unit" key={label}>
              <strong>{String(value).padStart(2, '0')}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        {done ? (
          <p className="wl-done">✅ Merci ! Nous vous écrirons sur WhatsApp dès l'ouverture de la boutique.</p>
        ) : (
          <form className="wl-form" onSubmit={handleSubmit}>
            <input className="wl-hp" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            <input type="text" placeholder="Votre prénom" value={name} onChange={(e) => setName(e.target.value)} />
            <input type="tel" placeholder="Votre numéro WhatsApp (ex. 07 00 00 00 00)" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <button type="submit" className="btn btn-gold">🔔 Me prévenir</button>
          </form>
        )}

        <p className="wl-note">
          En laissant votre numéro, vous acceptez d'être contacté(e) sur WhatsApp au sujet de l'ouverture. Aucun spam.
        </p>
      </div>
    </section>
  );
}
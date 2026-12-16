import React, { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { CheckCircle2, Clock, Mail, Phone, Send } from 'lucide-react';
import { useThemeColors } from '../components/ThemeContext';
import { useContent } from '../content/ContentContext';
import { WhatsAppIcon } from '../components/SocialIcons';
import { MOTION_OK, telHref, whatsappHref } from '../lib/motion';

const encode = (data) => new URLSearchParams(data).toString();

const Contact = () => {
  const colors = useThemeColors();
  const { contact, offers, mission } = useContent();
  const [params] = useSearchParams();
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const pageRef = useRef(null);

  const choices = [...offers.packs.map((p) => p.name), ...mission.items.map((m) => m.title), 'Autre / sur mesure'];
  const preselected = params.get('pack') || params.get('prestation') || '';

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from('.contact-reveal', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', delay: 0.1 });
    });
    return () => mm.revert();
  }, { scope: pageRef });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encode(new FormData(form)),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
      form.reset();
    } catch {
      setStatus('error');
    }
  };

  const fieldStyle = { backgroundColor: colors.bgCard, color: colors.textPrimary, border: `1px solid ${colors.accent}30` };
  const label = (htmlFor, text, optional) => (
    <label htmlFor={htmlFor} className="block text-sm font-semibold mb-2" style={{ color: colors.textPrimary }}>
      {text} {optional && <span className="font-normal" style={{ color: colors.textMuted }}>(facultatif)</span>}
    </label>
  );

  return (
    <main ref={pageRef} className="pt-28 pb-20 px-6" style={{ background: colors.bgPrimary }}>
      <div className="max-w-6xl mx-auto">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] items-start">
          <div className="space-y-6 lg:sticky lg:top-28">
            <p className="contact-reveal text-sm uppercase tracking-[0.3em] font-semibold" style={{ color: colors.accent }}>Contact</p>
            <h1 className="contact-reveal font-display text-4xl md:text-5xl font-bold leading-tight text-balance" style={{ color: colors.textPrimary }}>
              {contact.title}
            </h1>
            <p className="contact-reveal text-base md:text-lg leading-relaxed" style={{ color: colors.textSecondary }}>
              {contact.intro}
            </p>

            <div className="contact-reveal rounded-3xl p-6 md:p-8 space-y-5" style={{ backgroundColor: colors.bgCard }}>
              <div className="flex gap-4">
                <Clock className="shrink-0 mt-1" size={20} style={{ color: colors.accent }} aria-hidden />
                <div>
                  <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: colors.textMuted }}>Disponibilités</p>
                  <p className="text-base md:text-lg font-semibold" style={{ color: colors.textPrimary }}>{contact.availability}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Mail className="shrink-0 mt-1" size={20} style={{ color: colors.accent }} aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: colors.textMuted }}>Email</p>
                  <a href={`mailto:${contact.email}`} className="text-base md:text-lg break-all underline-offset-4 hover:underline" style={{ color: colors.textSecondary }}>
                    {contact.email}
                  </a>
                </div>
              </div>
              <div className="flex gap-4">
                <Phone className="shrink-0 mt-1" size={20} style={{ color: colors.accent }} aria-hidden />
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: colors.textMuted }}>Téléphone / WhatsApp</p>
                  {contact.phones.map((p) => (
                    <div key={p.number} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <a href={telHref(p.number)} className="text-base md:text-lg underline-offset-4 hover:underline" style={{ color: colors.textSecondary }}>
                        {p.number}
                      </a>
                      {p.label && <span className="text-xs" style={{ color: colors.textMuted }}>{p.label}</span>}
                      {p.whatsapp && (
                        <a href={whatsappHref(p.number)} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full transition-transform hover:scale-105"
                          style={{ backgroundColor: '#25D36622', color: colors.isDark ? '#4ADE80' : '#15803D' }}>
                          <WhatsAppIcon size={13} /> WhatsApp
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="contact-reveal rounded-3xl p-6 md:p-10 shadow-xl" style={{ backgroundColor: colors.bgSecondary, border: `1px solid ${colors.accent}30` }}>
            {status === 'sent' ? (
              <div className="py-12 text-center space-y-4" role="status">
                <CheckCircle2 size={56} className="mx-auto" style={{ color: colors.accent }} aria-hidden />
                <h2 className="font-display text-3xl font-bold" style={{ color: colors.textPrimary }}>Merci, c’est bien reçu !</h2>
                <p style={{ color: colors.textSecondary }}>Nous revenons vers vous sous 24h avec une proposition personnalisée.</p>
                <button type="button" onClick={() => setStatus('idle')} className="mt-4 underline underline-offset-4" style={{ color: colors.accent }}>
                  Envoyer une autre demande
                </button>
              </div>
            ) : (
              <form name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={handleSubmit} className="space-y-5">
                <input type="hidden" name="form-name" value="contact" />
                <p className="hidden">
                  <label>Ne pas remplir si vous êtes humain : <input name="bot-field" tabIndex={-1} autoComplete="off" /></label>
                </p>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    {label('name', 'Nom complet')}
                    <input id="name" type="text" name="name" required autoComplete="name" className="field" style={fieldStyle} />
                  </div>
                  <div>
                    {label('phone', 'Téléphone / WhatsApp', true)}
                    <input id="phone" type="tel" name="phone" autoComplete="tel" inputMode="tel" className="field" style={fieldStyle} />
                  </div>
                </div>

                <div>
                  {label('email', 'Email')}
                  <input id="email" type="email" name="email" required autoComplete="email" className="field" style={fieldStyle} />
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    {label('pack', 'Prestation souhaitée', true)}
                    <select id="pack" name="pack" defaultValue={choices.includes(preselected) ? preselected : ''} className="field" style={fieldStyle}>
                      <option value="">Je ne sais pas encore</option>
                      {choices.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    {label('date', 'Date de l’événement', true)}
                    <input id="date" type="date" name="date" className="field" style={{ ...fieldStyle, colorScheme: colors.isDark ? 'dark' : 'light' }} />
                  </div>
                </div>

                <div>
                  {label('message', 'Votre message')}
                  <textarea id="message" name="message" rows="6" required className="field resize-y min-h-32" style={fieldStyle}
                    placeholder="Pour qui, à quelle occasion, quelle ambiance…" />
                </div>

                {status === 'error' && (
                  <p role="alert" className="text-sm rounded-xl px-4 py-3" style={{ backgroundColor: '#EF444422', color: colors.isDark ? '#FCA5A5' : '#B91C1C' }}>
                    L’envoi a échoué. Réessayez, ou écrivez-nous directement à {contact.email}.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 text-sm md:text-base font-semibold transition-all hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
                  style={{ backgroundColor: colors.accent, color: colors.accentInk, boxShadow: '0 18px 40px rgba(255, 193, 7, 0.25)' }}
                >
                  <Send size={18} aria-hidden />
                  {status === 'sending' ? 'Envoi en cours…' : 'Envoyer la demande'}
                </button>
                <p className="text-xs text-center" style={{ color: colors.textMuted }}>
                  En envoyant ce formulaire, vous acceptez d’être recontacté par notre équipe.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Contact;

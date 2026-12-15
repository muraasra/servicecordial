import React, { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Play } from 'lucide-react';
import { useThemeColors } from './ThemeContext';
import { useContent } from '../content/ContentContext';
import { FacebookIcon, TikTokIcon } from './SocialIcons';
import { MOTION_OK } from '../lib/motion';

const tiktokId = (url = '') => url.match(/video\/(\d+)/)?.[1];
const tiktokHandle = (url = '') => url.match(/tiktok\.com\/(@[\w.-]+)/)?.[1];

/**
 * Façade TikTok : rien n'est chargé depuis TikTok tant que le visiteur ne clique pas.
 * (Un embed TikTok classique télécharge ~1,5 Mo de scripts et dépose des traceurs dès l'affichage.)
 */
function TikTokFacade({ url, colors, index }) {
  const [active, setActive] = useState(false);
  const id = tiktokId(url);
  if (!id) return null;

  return (
    <div className="social-card relative rounded-2xl overflow-hidden mx-auto w-full max-w-[325px] aspect-[9/16]"
      style={{ backgroundColor: colors.bgCard, border: `1px solid ${colors.accent}30` }}>
      {active ? (
        <iframe
          src={`https://www.tiktok.com/embed/v2/${id}?lang=fr-FR`}
          title={`Vidéo TikTok Service Cordial n°${index + 1}`}
          className="absolute inset-0 w-full h-full"
          allow="encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      ) : (
        <button type="button" onClick={() => setActive(true)}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center"
          style={{ background: `linear-gradient(160deg, ${colors.accent}22, transparent 60%), radial-gradient(circle at 70% 80%, #25F4EE22, transparent 50%), radial-gradient(circle at 20% 90%, #FE2C5522, transparent 50%)` }}
          aria-label={`Lire la vidéo TikTok n°${index + 1} (chargée depuis TikTok)`}>
          <span className="pulse-ring relative isolate grid place-items-center w-16 h-16 rounded-full transition-transform group-hover:scale-110"
            style={{ backgroundColor: colors.accent, color: colors.accentInk }}>
            <Play size={26} aria-hidden className="ml-1" />
          </span>
          <span className="font-display text-lg font-bold" style={{ color: colors.textPrimary }}>Vidéo n°{index + 1}</span>
          <span className="text-xs" style={{ color: colors.textMuted }}>Le lecteur TikTok se charge au clic</span>
        </button>
      )}
    </div>
  );
}

/**
 * Bloc « Suivez-nous » — Facebook + TikTok traités à l'identique.
 * Reprend le bloc Facebook d'origine du pied de page et ses animations
 * (apparition au scroll + pulsation douce du bouton d'abonnement).
 */
export default function SocialHub() {
  const colors = useThemeColors();
  const { social } = useContent();
  const ref = useRef(null);

  const networks = [
    { key: 'facebook', Icon: FacebookIcon, brand: '#1877F2', ...social.facebook },
    { key: 'tiktok', Icon: TikTokIcon, brand: colors.isDark ? '#FFFFFF' : '#000000', ...social.tiktok },
  ];
  const videos = (social.tiktokVideos || []).filter(tiktokId);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // ANIMATION D'ORIGINE n°15 — apparition du bloc au scroll
      gsap.from(ref.current, { y: 40, opacity: 0, duration: 0.9, ease: 'power2.out', scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true } });
      gsap.from(gsap.utils.toArray('.social-card', ref.current), {
        y: 30, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power2.out',
        scrollTrigger: { trigger: ref.current, start: 'top 80%', once: true },
      });
      // ANIMATION D'ORIGINE n°16 — pulsation douce du bouton « Abonnez-vous » (étendue au bouton TikTok, en décalé)
      gsap.utils.toArray('.subscribe-pulse', ref.current).forEach((el, i) => {
        gsap.to(el, { scale: 1.03, duration: 1.8, ease: 'power1.inOut', repeat: -1, yoyo: true, delay: i * 0.9 });
      });
    });
    return () => mm.revert();
  }, { scope: ref, dependencies: [videos.length], revertOnUpdate: true });

  return (
    <section ref={ref} id="reseaux" aria-labelledby="reseaux-titre" className="p-8 md:p-12 rounded-3xl mb-16" style={{ backgroundColor: colors.bgSecondary }}>
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h2 id="reseaux-titre" className="font-display text-3xl md:text-4xl font-bold mb-4" style={{ color: colors.textPrimary }}>
          {social.title}
        </h2>
        <p className="text-sm md:text-base" style={{ color: colors.textSecondary }}>{social.subtitle}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5 max-w-4xl mx-auto">
        {networks.map(({ key, Icon, brand, url, label, description, cta }) => {
          const handle = key === 'tiktok' ? tiktokHandle(url) : null;
          return (
            <article key={key} className="social-card group relative flex flex-col items-center text-center gap-4 p-7 rounded-2xl transition-transform duration-300 hover:-translate-y-1"
              style={{ backgroundColor: colors.bgCard, border: `1px solid ${colors.accent}30`, boxShadow: '0 18px 40px rgba(0,0,0,0.12)' }}>
              <span className="grid place-items-center w-16 h-16 rounded-2xl transition-transform duration-500 group-hover:rotate-6"
                style={{ backgroundColor: `${colors.accent}1F`, color: brand, border: `1px solid ${colors.accent}40` }}>
                <Icon size={30} />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold" style={{ color: colors.textPrimary }}>{label}</h3>
                {handle && <p className="text-sm font-medium" style={{ color: colors.accent }}>{handle}</p>}
              </div>
              <p className="text-sm leading-relaxed flex-1" style={{ color: colors.textSecondary }}>{description}</p>
              {url ? (
                <a href={url} target="_blank" rel="noopener noreferrer"
                  className="subscribe-pulse inline-flex items-center gap-2 px-8 py-3 rounded-full font-bold"
                  style={{ backgroundColor: colors.accent, color: colors.accentInk, boxShadow: '0 10px 26px rgba(255,193,7,0.28)' }}>
                  <Icon size={18} /> {cta}
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              ) : (
                <span className="inline-flex px-8 py-3 rounded-full font-semibold" style={{ border: `1px dashed ${colors.accent}80`, color: colors.textMuted }}>
                  Bientôt disponible
                </span>
              )}
            </article>
          );
        })}
      </div>

      {videos.length > 0 && (
        <div className="mt-12">
          <h3 className="text-center font-display text-2xl font-bold mb-6" style={{ color: colors.textPrimary }}>
            À l’affiche sur TikTok
          </h3>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.slice(0, 6).map((v, i) => <TikTokFacade key={v} url={v} index={i} colors={colors} />)}
          </div>
        </div>
      )}
    </section>
  );
}

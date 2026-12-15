import React, { useEffect, useRef, useState } from "react";
import { Link } from 'react-router-dom';
import { useThemeColors } from "./ThemeContext";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play } from "lucide-react";
import Picture from "./Picture";
import { useContent } from "../content/ContentContext";
import { resolveVideo } from "../lib/media";
import { MOTION_OK, prefersReducedMotion, saveData } from "../lib/motion";

/**
 * Vidéo légère : 480p sur mobile, 720p au-delà, poster immédiat,
 * lecture automatique uniquement si l'utilisateur accepte les animations et n'est pas en mode économie de données,
 * mise en pause automatique hors écran (économie batterie / CPU).
 */
function HeroVideo({ id = 'hero-video', className = '', controls = false, label }) {
  const v = resolveVideo(id);
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [allowed] = useState(() => !prefersReducedMotion() && !saveData());

  useEffect(() => {
    const ok = allowed;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && ok && el.dataset.userPaused !== '1') el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [allowed]);

  if (!v) return null;
  const toggle = () => {
    const el = ref.current;
    if (el.paused) {
      el.dataset.userPaused = '0';
      el.play().catch(() => {});
    } else {
      el.dataset.userPaused = '1';
      el.pause();
    }
  };

  return (
    <>
      <video
        ref={ref}
        className={className}
        poster={v.poster}
        muted
        loop
        playsInline
        preload={allowed ? 'auto' : 'none'}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src={v.small} type="video/mp4" media="(max-width: 767px)" />
        <source src={v.large} type="video/mp4" />
      </video>
      {controls && (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'Mettre la vidéo en pause' : 'Lire la vidéo'}
          className="absolute bottom-4 right-4 z-10 grid place-items-center w-11 h-11 rounded-full backdrop-blur-md transition-transform hover:scale-110"
          style={{ backgroundColor: 'rgba(15,23,42,0.55)', color: '#FFC107' }}
        >
          {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
        </button>
      )}
    </>
  );
}

export default function Heros() {
  const colors = useThemeColors();
  const { hero, mission } = useContent();
  const containerRef = useRef(null);
  const heroRef = useRef(null);
  const mediaRef = useRef(null);
  const [activeMissionIndex, setActiveMissionIndex] = useState(0);

  const items = mission.items;
  const activeItem = items[Math.min(activeMissionIndex, items.length - 1)] || items[0];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // ANIMATION D'ORIGINE n°4 — « effet Freepik » (desktop) :
      // section épinglée, le texte s'efface vers le haut, la vidéo s'agrandit jusqu'au plein écran
      // et les trois images flottantes s'envolent. Désactivée si l'utilisateur demande moins d'animations.
      mm.add(`(min-width: 1024px) and ${MOTION_OK}`, () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "+=150%",
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        });

        tl.to(".hero-ui-header", { y: -200, opacity: 0, duration: 0.4, ease: "power2.out" }, 0)
          .to(".center-video-wrapper", { width: "100vw", height: "100vh", borderRadius: "0px", ease: "power1.inOut", duration: 1.2 }, 0)
          // (dans la version d'origine « opacity: 30 » était plafonné à 1 : les images restent donc pleinement visibles)
          .to(".img-float-1", { x: -200, y: -300, rotate: -20, duration: 1.5 }, 0)
          .to(".img-float-2", { x: -300, y: 200, rotate: 15, duration: 1.5 }, 0)
          .to(".img-float-3", { x: 300, y: 50, rotate: 20, duration: 1.5 }, 0);
      });

      // ANIMATION D'ORIGINE n°5 — léger zoom de la vidéo au scroll (mobile / tablette)
      mm.add(`(max-width: 1023px) and ${MOTION_OK}`, () => {
        gsap.to(".center-video-wrapper", {
          scale: 1.05,
          scrollTrigger: { trigger: heroRef.current, start: "top top", end: "bottom center", scrub: true },
        });
      });

      // NOUVEAU — apparition douce du texte d'accueil au chargement
      mm.add(MOTION_OK, () => {
        gsap.from(".hero-ui-header > *", { y: 24, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power3.out", delay: 0.3 });
      });

      // ANIMATION D'ORIGINE n°6 — la mission active suit le scroll
      const nodes = containerRef.current?.querySelectorAll(".mission-item");
      nodes?.forEach((item, idx) => {
        ScrollTrigger.create({
          trigger: item,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setActiveMissionIndex(idx),
          onEnterBack: () => setActiveMissionIndex(idx),
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [items.length], revertOnUpdate: true }
  );

  // NOUVEAU — fondu du visuel de la carte active à chaque changement de mission
  useGSAP(() => {
    if (!mediaRef.current || prefersReducedMotion()) return;
    gsap.fromTo(mediaRef.current, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" });
  }, { dependencies: [activeItem?.id] });

  const floatBorder = { border: `4px solid ${colors.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'}` };

  return (
    <section ref={containerRef} id="accueil" aria-label="Accueil" style={{ background: colors.bgPrimary }}>
      {/* Ancien identifiant conservé pour les liens existants (« acceuil ») */}
      <span id="acceuil" aria-hidden className="block" />

      {/* HERO */}
      <div
        ref={heroRef}
        className="relative w-full min-h-[100svh] overflow-hidden flex flex-col items-center justify-center px-6 pt-28 pb-16 lg:py-32"
      >
        {/* Images flottantes (desktop) */}
        <div className="absolute inset-0 w-full h-full pointer-events-none z-0 hidden lg:block" aria-hidden>
          <div className="img-float-1 absolute top-[20%] left-[10%] w-[280px] h-[190px] rounded-2xl overflow-hidden shadow-2xl -rotate-6 will-change-transform" style={floatBorder}>
            <Picture image="hero-float-1" sizes="280px" className="block w-full h-full" imgClassName="w-full h-full object-cover" />
          </div>
          <div className="img-float-2 absolute bottom-[15%] left-[10%] w-[240px] h-[300px] rounded-2xl overflow-hidden shadow-2xl rotate-3 will-change-transform" style={floatBorder}>
            <Picture image="hero-float-2" sizes="400px" className="block w-full h-full" imgClassName="w-full h-full object-cover" />
          </div>
          <div className="img-float-3 absolute top-[25%] right-[5%] w-[320px] h-[400px] rounded-2xl overflow-hidden shadow-2xl rotate-6 will-change-transform" style={floatBorder}>
            <Picture image="hero-float-3" sizes="400px" className="block w-full h-full" imgClassName="w-full h-full object-cover" />
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center w-full max-w-6xl">
          <div className="hero-ui-header flex flex-col items-center gap-6 text-center max-w-4xl mb-10 lg:mb-12">
            <h1
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-normal leading-[1.05] tracking-tight text-balance"
              style={{ color: colors.textPrimary }}
            >
              {hero.title}
            </h1>

            <p className="text-base lg:text-xl max-w-2xl text-pretty" style={{ color: colors.textSecondary }}>
              {hero.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Link
                to="/contact"
                className="group flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition-all hover:scale-105 shadow-lg"
                style={{ backgroundColor: colors.accent, color: colors.accentInk, boxShadow: '0 12px 32px rgba(255,193,7,0.3)' }}
              >
                {hero.ctaLabel}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="-49 141 512 512" width="16" height="16" fill="currentColor" aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                  <path d="M-24 422h401.645l-72.822 72.822c-9.763 9.763-9.763 25.592 0 35.355 9.763 9.764 25.593 9.762 35.355 0l115.5-115.5a25 25 0 0 0 0-35.355l-115.5-115.5c-9.763-9.762-25.593-9.763-35.355 0-9.763 9.763-9.763 25.592 0 35.355l72.822 72.822H-24c-13.808 0-25 11.193-25 25S-37.808 422-24 422"></path>
                </svg>
              </Link>
              <Link
                to="/#nos-offres"
                className="rounded-full px-7 py-3.5 text-sm font-semibold transition-colors"
                style={{ color: colors.textPrimary, border: `1px solid ${colors.line}`, backgroundColor: colors.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)' }}
              >
                Découvrir nos offres
              </Link>
            </div>
          </div>

          {/* Vidéo centrale */}
          <div
            className="center-video-wrapper relative overflow-hidden shadow-2xl mx-auto z-50
                 w-full sm:w-[95%] h-[46svh] rounded-3xl
                 lg:w-[80%] lg:h-[60vh] lg:max-w-[1200px] lg:rounded-[24px]"
            style={{ backgroundColor: colors.bgCard }}
          >
            <HeroVideo className="w-full h-full object-cover" controls label="Aperçu de nos mises en scène" />
            <div className="absolute inset-0 bg-black/10 pointer-events-none"></div>
          </div>
        </div>
      </div>

      {/* SECTION MISSION */}
      <div id="notre-mission" className="mission-section max-w-6xl mx-auto px-6 py-20 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 md:gap-16">

          <div className="mission-content space-y-8">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] mb-3 font-bold" style={{ color: colors.accent }}>
                {mission.eyebrow}
              </p>
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-4 leading-tight text-balance" style={{ color: colors.textPrimary }}>
                {mission.title}
              </h2>
              <p className="text-base leading-relaxed" style={{ color: colors.textSecondary }}>
                {mission.intro}
              </p>
            </div>

            <ul className="space-y-3">
              {items.map((item, idx) => {
                const active = item.id === activeItem?.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      className="mission-item w-full text-left p-5 rounded-xl transition-all duration-300 hover:scale-[1.02]"
                      style={{
                        backgroundColor: active ? `${colors.accent}20` : colors.isDark ? "rgba(255,255,255,0.03)" : "rgba(15,23,42,0.04)",
                        border: `2px solid ${active ? colors.accent : colors.line}`,
                      }}
                      onMouseEnter={() => setActiveMissionIndex(idx)}
                      onFocus={() => setActiveMissionIndex(idx)}
                      onClick={() => setActiveMissionIndex(idx)}
                    >
                      <span className="block font-bold mb-1.5 text-base" style={{ color: colors.textPrimary }}>
                        <span aria-hidden className="mr-2">{item.emoji}</span>{item.title}
                      </span>
                      <span className="block text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
                        {item.desc}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mission-content">
            <div className="md:sticky md:top-24 space-y-6">

              {/* Carte de la mission active — affiche désormais son visuel (photo ou vidéo) */}
              <div
                className="rounded-3xl overflow-hidden transition-all duration-500"
                style={{
                  background: `linear-gradient(135deg, ${colors.accent}15, ${colors.accent}05)`,
                  border: `2px solid ${colors.accent}50`,
                  boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                }}
                aria-live="polite"
              >
                <div ref={mediaRef} className="relative aspect-[16/10] overflow-hidden" style={{ backgroundColor: colors.bgCard }}>
                  {activeItem?.media === 'video' ? (
                    <HeroVideo id={activeItem.image} className="w-full h-full object-cover" label={activeItem.title} />
                  ) : (
                    <Picture
                      key={activeItem?.image}
                      image={activeItem?.image}
                      alt={activeItem?.title}
                      sizes="(min-width: 768px) 560px, 100vw"
                      className="block w-full h-full"
                      imgClassName="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to top, rgba(11,18,32,0.55), transparent 55%)' }} />
                </div>

                <div className="p-7 md:p-9 space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center text-2xl" style={{ backgroundColor: `${colors.accent}30` }} aria-hidden>
                      {activeItem?.emoji}
                    </div>
                    <h3 className="font-display text-2xl md:text-3xl font-bold" style={{ color: colors.textPrimary }}>
                      {activeItem?.title}
                    </h3>
                  </div>
                  <p className="text-lg leading-relaxed" style={{ color: colors.textSecondary }}>
                    {activeItem?.desc}
                  </p>
                  <div className="pt-2 flex items-center gap-3">
                    <div className="h-1 w-20 rounded-full" style={{ backgroundColor: colors.accent }} />
                    <span className="text-xs uppercase tracking-wider font-bold" style={{ color: colors.accent }}>
                      {mission.badge}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {mission.stats.map((s) => (
                  <div key={s.label} className="p-6 rounded-2xl text-center" style={{ backgroundColor: `${colors.accent}10`, border: `1px solid ${colors.accent}30` }}>
                    <p className="text-3xl font-bold mb-1" style={{ color: colors.accent }}>{s.value}</p>
                    <p className="text-sm" style={{ color: colors.textSecondary }}>{s.label}</p>
                  </div>
                ))}
              </div>

              <Link
                to={`/contact?prestation=${encodeURIComponent(activeItem?.title || '')}`}
                className="block w-full text-center px-6 py-4 rounded-full font-semibold transition-all hover:scale-105"
                style={{ backgroundColor: colors.accent, color: colors.accentInk, boxShadow: '0 10px 30px rgba(255, 193, 7, 0.3)' }}
              >
                {mission.ctaLabel}
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

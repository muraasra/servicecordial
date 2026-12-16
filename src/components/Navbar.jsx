import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink } from 'react-router-dom';
import { useTheme, useThemeColors } from './ThemeContext';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { MOTION_OK, REDUCED } from "../lib/motion";

const LINKS = [
  { to: '/#accueil', label: 'Accueil' },
  { to: '/#nos-offres', label: 'Nos offres' },
  { to: '/#notre-art', label: 'Notre art' },
  { to: '/#reseaux', label: 'Réseaux' },
  { to: '/contact', label: 'Contact', page: true },
];

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const colors = useThemeColors();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const navRef = useRef(null);
  const panelRef = useRef(null);
  const menuButtonRef = useRef(null);
  const lastScrollY = useRef(0);
  const hideTimeoutRef = useRef(null);
  const menuOpenRef = useRef(false);
  useEffect(() => { menuOpenRef.current = menuOpen; }, [menuOpen]);

  const clearHide = () => hideTimeoutRef.current && clearTimeout(hideTimeoutRef.current);

  // ANIMATION D'ORIGINE n°3 — masquer au scroll vers le bas, réafficher au scroll vers le haut,
  // puis disparition automatique après 5 s d'inactivité.
  // Amélioration : l'écouteur n'est plus réinstallé à chaque pixel scrollé (ref au lieu d'un state)
  // et la barre reste visible tant que le menu est ouvert ou qu'un élément y a le focus clavier.
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const keep = menuOpenRef.current || navRef.current?.contains(document.activeElement);

        if (y < 50 || keep) {
          setIsVisible(true);
          clearHide();
        } else if (y < lastScrollY.current) {
          setIsVisible(true);
          clearHide();
          hideTimeoutRef.current = setTimeout(() => {
            if (window.scrollY > 100 && !menuOpenRef.current) setIsVisible(false);
          }, 5000);
        } else if (y > lastScrollY.current && y > 100) {
          setIsVisible(false);
          clearHide();
        }
        lastScrollY.current = y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearHide();
    };
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    // ANIMATION D'ORIGINE n°1 — entrée de la barre depuis le haut
    mm.add(MOTION_OK, () => {
      gsap.fromTo(navRef.current, { y: -100, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", delay: 0.2 });
    });

    // ANIMATION D'ORIGINE n°2 — fond flouté qui apparaît progressivement au scroll
    gsap.fromTo(
      navRef.current,
      { backgroundColor: "rgba(15, 23, 42, 0)", backdropFilter: "blur(0px)" },
      {
        backgroundColor: colors.navBg,
        backdropFilter: "blur(20px)",
        ease: "power2.inOut",
        scrollTrigger: { trigger: document.documentElement, start: "top -50", end: "top -100", scrub: 1 },
      }
    );
    return () => mm.revert();
  }, { dependencies: [colors.navBg], revertOnUpdate: true });

  // Show / hide animé (ignoré au premier rendu pour ne pas interférer avec l'entrée)
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (!navRef.current) return;
    const reduced = window.matchMedia(REDUCED).matches;
    gsap.to(navRef.current, {
      y: isVisible ? 0 : -110,
      opacity: isVisible ? 1 : 0,
      duration: reduced ? 0 : 0.4,
      ease: "power2.inOut",
    });
  }, [isVisible]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setMenuOpen(false);
    if (restoreFocus) menuButtonRef.current?.focus();
  }, []);

  // Menu mobile : animation d'ouverture (nouvelle), touche Échap, blocage du scroll de fond
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === 'Escape' && closeMenu(true);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (panelRef.current && !window.matchMedia(REDUCED).matches) {
      gsap.fromTo(panelRef.current, { y: -12, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out' });
      gsap.fromTo(panelRef.current.querySelectorAll('a'), { x: -12, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, stagger: 0.05, delay: 0.08, ease: 'power2.out' });
    }
    panelRef.current?.querySelector('a')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [menuOpen, closeMenu]);

  return (
    <nav
      ref={navRef}
      aria-label="Navigation principale"
      className="fixed top-0 left-0 right-0 z-50"
      style={{ color: colors.navText, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)' }}
      onMouseEnter={() => {
        if (window.scrollY > 100) {
          setIsVisible(true);
          clearHide();
        }
      }}
      onFocus={() => setIsVisible(true)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">

          {/* LOGO */}
          <Link to="/#accueil" className="flex items-center gap-3 rounded-lg" aria-label="Service Cordial — accueil">
            <picture>
              <source type="image/webp" srcSet="/media/logo-96.webp 1x, /media/logo-192.webp 2x" />
              <img src="/media/logo-96.png" alt="" width="43" height="64" className="h-16 w-auto" fetchPriority="high" />
            </picture>
          </Link>

          {/* MENU DESKTOP */}
          <div className="hidden md:flex gap-8 items-center">
            {LINKS.map((l) => (
              l.page ? (
                <NavLink key={l.to} to={l.to}
                  className="nav-link font-display font-bold transition-transform duration-300 hover:scale-110"
                  style={{ color: colors.navText, textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  {l.label}
                </NavLink>
              ) : (
                <Link key={l.to} to={l.to}
                  className="nav-link font-display font-bold transition-transform duration-300 hover:scale-110"
                  style={{ color: colors.navText, textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  {l.label}
                </Link>
              )
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/contact"
              className="hidden lg:inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold transition-all hover:scale-105"
              style={{ backgroundColor: colors.accent, color: colors.accentInk, boxShadow: '0 8px 24px rgba(255,193,7,0.3)' }}
            >
              Réserver
            </Link>

            {/* Bouton thème — rotation au survol conservée */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}
              aria-pressed={isDark}
              className="p-2.5 rounded-full transition-all duration-300 hover:scale-110 hover:rotate-12"
              style={{
                backgroundColor: isDark ? '#FFC107' : '#1E293B',
                color: isDark ? '#0F172A' : '#FFC107',
                boxShadow: isDark ? '0 4px 15px rgba(255, 193, 7, 0.4)' : '0 4px 15px rgba(30, 41, 59, 0.4)',
              }}
            >
              {isDark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
            </button>

            {/* BOUTON MOBILE */}
            <button
              ref={menuButtonRef}
              type="button"
              className="md:hidden p-2 rounded-lg"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              style={{ color: colors.navText }}
            >
              {menuOpen ? <X size={26} aria-hidden /> : <Menu size={26} aria-hidden />}
            </button>
          </div>
        </div>

        {/* MENU MOBILE */}
        {menuOpen && (
          <>
            {/* Voile rendu dans <body> : la barre étant transformée par GSAP, un « fixed » interne ne couvrirait pas l'écran */}
            {createPortal(
              <button
                type="button"
                aria-label="Fermer le menu"
                tabIndex={-1}
                onClick={() => closeMenu()}
                className="fixed inset-0 md:hidden z-40 cursor-default"
                style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(2px)" }}
              />,
              document.body
            )}
            <div
              id="menu-mobile"
              ref={panelRef}
              className="md:hidden relative z-50 mt-2 mb-4 p-3 rounded-2xl border shadow-xl"
              style={{
                backgroundColor: isDark ? "rgba(15, 23, 42, 0.98)" : "rgba(255,255,255,0.98)",
                borderColor: isDark ? "rgba(255, 193, 7, 0.25)" : "rgba(15, 23, 42, 0.12)",
                backdropFilter: "blur(16px)",
              }}
            >
              {LINKS.map((l, i) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => closeMenu()}
                  className={`${i ? 'mt-2 ' : ''}block py-3.5 px-4 rounded-xl font-display font-bold text-lg transition-colors duration-300 bg-(--item-bg) hover:bg-(--item-hover) focus-visible:bg-(--item-hover)`}
                  style={{
                    color: isDark ? "#FFFFFF" : "#0F172A",
                    '--item-bg': isDark ? "rgba(255, 193, 7, 0.16)" : "rgba(15, 23, 42, 0.06)",
                    '--item-hover': isDark ? "rgba(255, 193, 7, 0.28)" : "rgba(255, 193, 7, 0.22)",
                  }}
                >
                  {l.label}
                </Link>
              ))}
              <Link
                to="/contact"
                onClick={() => closeMenu()}
                className="mt-3 block text-center py-3.5 rounded-xl font-semibold"
                style={{ backgroundColor: colors.accent, color: colors.accentInk }}
              >
                Préparer une surprise
              </Link>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}

import React, { useRef } from "react";
import { Link } from 'react-router-dom';
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Mail, Phone } from "lucide-react";
import { useThemeColors } from './ThemeContext';
import { useContent } from '../content/ContentContext';
import SocialHub from './SocialHub';
import { FacebookIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';
import { MOTION_OK, telHref, whatsappHref } from '../lib/motion';

export default function Footer() {
  const colors = useThemeColors();
  const { contact, social, footer } = useContent();
  const footerRef = useRef(null);

  // ANIMATION D'ORIGINE n°17 — apparition des colonnes en cascade
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(footerRef.current.querySelectorAll('.footer-column'), {
        y: 20, opacity: 0, duration: 0.8, ease: "power2.out", stagger: 0.12,
        scrollTrigger: { trigger: footerRef.current, start: "top 85%", once: true },
      });
    });
    return () => mm.revert();
  }, []);

  const linkCls = "transition-colors hover:text-[#FFC107] focus-visible:text-[#FFC107]";

  return (
    <div className="py-16 px-4 sm:px-6" style={{ background: colors.bgPrimary }}>
      <div className="max-w-7xl mx-auto">
        <SocialHub />

        <footer ref={footerRef} className="p-8 md:p-12 rounded-3xl" style={{ backgroundColor: colors.bgCard }}>
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="footer-column lg:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <picture>
                  <source type="image/webp" srcSet="/media/logo-96.webp 1x, /media/logo-192.webp 2x" />
                  <img src="/media/logo-96.png" alt="" width="32" height="48" loading="lazy" className="h-12 w-auto" />
                </picture>
                <p className="font-display text-xl md:text-2xl font-bold" style={{ color: colors.textPrimary }}>Service Cordial</p>
              </div>
              <p className="text-sm md:text-base leading-relaxed max-w-md" style={{ color: colors.textSecondary }}>
                {footer.tagline}
              </p>
              <div className="flex gap-3 mt-6">
                {[
                  { href: social.facebook.url, Icon: FacebookIcon, label: 'Facebook' },
                  { href: social.tiktok.url, Icon: TikTokIcon, label: 'TikTok' },
                ].filter((s) => s.href).map(({ href, Icon, label }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (nouvel onglet)`}
                    className="grid place-items-center w-11 h-11 rounded-full transition-all hover:scale-110 hover:bg-[#FFC107] hover:text-[#0F172A]"
                    style={{ border: `1px solid ${colors.accent}50`, color: colors.textPrimary }}>
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>

            <nav className="footer-column" aria-label="Liens utiles">
              <h2 className="font-semibold mb-4" style={{ color: colors.textPrimary }}>Liens utiles</h2>
              <ul className="text-sm space-y-2.5" style={{ color: colors.textMuted }}>
                <li><Link to="/#nos-offres" className={linkCls}>Nos offres</Link></li>
                <li><Link to="/#notre-mission" className={linkCls}>Notre mission</Link></li>
                <li><Link to="/#notre-art" className={linkCls}>Notre art</Link></li>
                <li><Link to="/contact" className={linkCls}>Contact & devis</Link></li>
              </ul>
            </nav>

            <div className="footer-column">
              <h2 className="font-semibold mb-4" style={{ color: colors.textPrimary }}>Contact</h2>
              <ul className="text-sm space-y-2.5" style={{ color: colors.textMuted }}>
                <li>
                  <a href={`mailto:${contact.email}`} className={`${linkCls} inline-flex items-center gap-2 break-all`}>
                    <Mail size={15} aria-hidden className="shrink-0" /> {contact.email}
                  </a>
                </li>
                {contact.phones.map((p) => (
                  <li key={p.number} className="flex items-center gap-3">
                    <a href={telHref(p.number)} className={`${linkCls} inline-flex items-center gap-2`}>
                      <Phone size={15} aria-hidden /> {p.number}
                    </a>
                    {p.whatsapp && (
                      <a href={whatsappHref(p.number)} target="_blank" rel="noopener noreferrer" className={linkCls} aria-label={`WhatsApp ${p.number}`}>
                        <WhatsAppIcon size={15} />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 text-center text-sm border-t" style={{ color: colors.textMuted, borderColor: colors.line }}>
            &copy; {new Date().getFullYear()} {footer.copyright}
          </div>
        </footer>
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { useThemeColors } from '../components/ThemeContext';

export default function NotFound() {
  const colors = useThemeColors();
  return (
    <main className="min-h-[80vh] flex items-center justify-center px-6 pt-28 pb-20" style={{ background: colors.bgPrimary }}>
      <div className="text-center max-w-lg">
        <p className="text-sm uppercase tracking-[0.3em] font-semibold mb-4" style={{ color: colors.accent }}>Erreur 404</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-4" style={{ color: colors.textPrimary }}>
          Cette surprise reste introuvable
        </h1>
        <p className="mb-8" style={{ color: colors.textSecondary }}>La page demandée n’existe pas ou a été déplacée.</p>
        <Link to="/" className="inline-flex rounded-full px-7 py-3.5 font-semibold transition-transform hover:scale-105"
          style={{ backgroundColor: colors.accent, color: colors.accentInk }}>
          Retour à l’accueil
        </Link>
      </div>
    </main>
  );
}

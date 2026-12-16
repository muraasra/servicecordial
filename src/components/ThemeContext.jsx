import React, { createContext, useContext, useState, useEffect, useMemo } from "react";

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

/** Thème initial : choix mémorisé, sinon préférence système (le script inline d'index.html évite le flash). */
const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
  } catch {
    /* stockage indisponible (navigation privée stricte) */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = isDark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#0B1220" : "#F8FAFC");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [isDark]);

  const value = useMemo(() => ({ isDark, toggleTheme: () => setIsDark((p) => !p) }), [isDark]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

/**
 * Charte graphique — inchangée par rapport à la version d'origine.
 * (Ajouts : `accentInk` = couleur du texte posé sur l'accent jaune, `line` = filets discrets.)
 */
export const useThemeColors = () => {
  const { isDark } = useTheme();

  return useMemo(
    () => ({
      bgPrimary: isDark
        ? "radial-gradient(58.98% 58.98% at 55.9% 41.02%, #1E293B 0%, #0B1220 60.45%, #0F172A 100%)"
        : "radial-gradient(58.98% 58.98% at 55.9% 41.02%, #F8FAFC 0%, #E2E8F0 60.45%, #CBD5E1 100%)",

      bgSecondary: isDark ? "#1B2540" : "#E2E8F0",
      bgCard: isDark ? "#0F1A33" : "#F1F5F9",

      textPrimary: isDark ? "#FFFFFF" : "#0F172A",
      textSecondary: isDark ? "#D1D5DB" : "#475569",
      textMuted: isDark ? "#9CA3AF" : "#64748B",

      accent: "#FFC107",
      accentInk: "#0F172A",
      line: isDark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)",

      navBg: isDark ? "#00000050" : "#FFFFFF80",
      navText: isDark ? "#F3F4F6" : "#1E293B",

      isDark,
    }),
    [isDark]
  );
};

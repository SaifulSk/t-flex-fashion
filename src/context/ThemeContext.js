"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  theme: "light",
  toggleTheme: () => {},
  mounted: false
});

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let initial = "light";
    try {
      const savedTheme = localStorage.getItem("tflex_theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        initial = savedTheme;
      }
    } catch {}
    document.documentElement.setAttribute("data-theme", initial);
    const raf = requestAnimationFrame(() => {
      setTheme(initial);
      setMounted(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    try {
      localStorage.setItem("tflex_theme", nextTheme);
    } catch {}
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

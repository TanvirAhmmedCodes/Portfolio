"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

export type ThemeMode = "dark" | "light";

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

const listeners = new Set<() => void>();

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  try {
    return localStorage.getItem("tanvir_theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function subscribeTheme(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === "tanvir_theme") callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function writeTheme(mode: ThemeMode) {
  try {
    localStorage.setItem("tanvir_theme", mode);
  } catch {
    // ignore storage errors
  }
  document.documentElement.classList.remove("dark", "light");
  document.documentElement.classList.add(mode);
  listeners.forEach((cb) => cb());
}

export function useTheme() {
  return useContext(ThemeContext);
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore<ThemeMode>(
    subscribeTheme,
    readStoredTheme,
    () => "dark",
  );

  useEffect(() => {
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(theme);
  }, [theme]);

  const setTheme = (mode: ThemeMode) => writeTheme(mode);
  const toggleTheme = () => writeTheme(theme === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

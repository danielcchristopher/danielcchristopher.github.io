"use client";
import { useEffect, useSyncExternalStore } from "react";
type Theme = "gold" | "auto" | "light" | "dark";
const next: Record<Theme, Theme> = {
  gold: "light",
  auto: "gold",
  light: "dark",
  dark: "auto",
};
let volatileTheme: Theme | null = null;
function snapshot(): Theme {
  try {
    const value = sessionStorage.getItem("portfolio-theme");
    return value === "dark" || value === "light" || value === "auto"
      ? value
      : "gold";
  } catch {
    return volatileTheme ?? "gold";
  }
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("portfolio-theme", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("portfolio-theme", callback);
  };
}
export function ThemeSwitch() {
  const theme = useSyncExternalStore(
    subscribe,
    snapshot,
    () => "gold" as Theme,
  );
  useEffect(() => {
    if (theme === "auto") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);
  function change() {
    volatileTheme = next[theme];
    try {
      sessionStorage.setItem("portfolio-theme", volatileTheme);
    } catch {}
    window.dispatchEvent(new Event("portfolio-theme"));
  }
  return (
    <button
      className="theme-switch"
      type="button"
      onClick={change}
      aria-label={`Theme: ${theme}. Change to ${next[theme]}.`}
      title={`Theme: ${theme}`}
    >
      <span aria-hidden="true" />
      {theme}
    </button>
  );
}

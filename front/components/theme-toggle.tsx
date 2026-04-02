"use client";

import { useState } from "react";

type ThemeMode = "light" | "dark";

const STORAGE_KEY = "costllm-theme";

function applyThemeToDocument(mode: ThemeMode) {
  const themeName = mode === "dark" ? "costllm-dark" : "costllm-light";
  document.documentElement.setAttribute("data-theme", themeName);
}

function SunIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7.2 7.2 0 0 0 9.8 9.8Z" />
    </svg>
  );
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.getAttribute("data-theme") === "costllm-dark"
        ? "dark"
        : "light";
    }

    return "light";
  });

  const updateTheme = (mode: ThemeMode) => {
    setTheme(mode);
    applyThemeToDocument(mode);
    window.localStorage.setItem(STORAGE_KEY, mode);
  };

  return (
    <div
      suppressHydrationWarning
      className="join rounded-full border border-base-300/70 bg-base-100/80 p-1 shadow-sm backdrop-blur"
      role="group"
      aria-label="Theme switcher"
    >
      <button
        type="button"
        className={`join-item btn btn-sm rounded-full border-0 px-3 ${
          theme === "light"
            ? "btn-primary text-primary-content"
            : "btn-ghost text-base-content/70"
        }`}
        onClick={() => updateTheme("light")}
        aria-pressed={theme === "light"}
      >
        <SunIcon />
        Light
      </button>
      <button
        type="button"
        className={`join-item btn btn-sm rounded-full border-0 px-3 ${
          theme === "dark"
            ? "btn-primary text-primary-content"
            : "btn-ghost text-base-content/70"
        }`}
        onClick={() => updateTheme("dark")}
        aria-pressed={theme === "dark"}
      >
        <MoonIcon />
        Dark
      </button>
    </div>
  );
}

"use client";

import { useTheme, Theme, THEME_NAMES } from "@/context/ThemeContext";

export default function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="theme-selector">
      <label htmlFor="theme-select" className="theme-selector-label">
        Theme:
      </label>
      <select
        id="theme-select"
        value={theme}
        onChange={(e) => setTheme(e.target.value as Theme)}
        className="theme-selector-dropdown"
      >
        {(Object.keys(THEME_NAMES) as Theme[]).map((key) => (
          <option key={key} value={key}>
            {THEME_NAMES[key]}
          </option>
        ))}
      </select>
    </div>
  );
}

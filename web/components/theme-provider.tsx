'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

type Mode = 'system' | 'light' | 'dark';

const ThemeContext = createContext<{ mode: Mode; setMode: (mode: Mode) => void } | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>('system');

  useEffect(() => {
    const stored = window.localStorage.getItem('synce_theme') as Mode | null;
    if (stored === 'light' || stored === 'dark' || stored === 'system') setMode(stored);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = mode === 'dark' || (mode === 'system' && media.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    apply();
    media.addEventListener('change', apply);
    window.localStorage.setItem('synce_theme', mode);
    return () => media.removeEventListener('change', apply);
  }, [mode]);

  const value = useMemo(() => ({ mode, setMode }), [mode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function ThemeSegments() {
  const context = useContext(ThemeContext);
  if (!context) return null;
  const options: { value: Mode; label: string }[] = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];
  return (
    <div className="segmented">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={context.mode === option.value ? 'is-active' : ''}
          onClick={() => context.setMode(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

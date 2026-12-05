// 'use client';

// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useState,
//   type ReactNode,
// } from 'react';

// export type ThemeMode = 'dark' | 'light';

// type ThemeContextValue = {
//   theme: ThemeMode;
//   setTheme: (next: ThemeMode) => void;
//   toggleTheme: () => void;
// };

// const ThemeContext = createContext<ThemeContextValue>({
//   theme: 'dark',
//   setTheme: () => {},
//   toggleTheme: () => {},
// });

// function applyThemeToDocument(mode: ThemeMode) {
//   document.documentElement.dataset.theme = mode;
//   document.documentElement.classList.toggle('dark', mode === 'dark');
//   document.documentElement.style.colorScheme = mode;
// }

// export function ThemeProvider({ children }: { children: ReactNode }) {
//   const [theme, setThemeState] = useState<ThemeMode>('dark');

//   useEffect(() => {
//     const saved = localStorage.getItem('geargridTheme');
//     const initial: ThemeMode = saved === 'light' ? 'light' : 'dark';
//     setThemeState(initial);
//     applyThemeToDocument(initial);
//   }, []);

//   const setTheme = useCallback((next: ThemeMode) => {
//     setThemeState(next);
//     localStorage.setItem('geargridTheme', next);
//     applyThemeToDocument(next);
//   }, []);

//   const toggleTheme = useCallback(() => {
//     setThemeState(prev => {
//       const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
//       localStorage.setItem('geargridTheme', next);
//       applyThemeToDocument(next);
//       return next;
//     });
//   }, []);

//   return (
//     <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
//       {children}
//     </ThemeContext.Provider>
//   );
// }

// export function useTheme() {
//   return useContext(ThemeContext);
// }

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type ThemeMode = 'dark' | 'light';

type ThemeContextValue = {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
};

const STORAGE_KEY = 'geargridTheme';

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  setTheme: () => {},
  toggleTheme: () => {},
});

function applyThemeToDocument(mode: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.classList.toggle('dark', mode === 'dark');
  root.style.colorScheme = mode;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('dark');

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    const initial: ThemeMode = saved === 'light' ? 'light' : 'dark';
    setThemeState(initial);
    applyThemeToDocument(initial);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyThemeToDocument(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'color-scheme';

function readMetaScheme(): 'light dark' | 'light' | 'dark' {
  const content = document
    .querySelector('meta[name="color-scheme"]')
    ?.getAttribute('content');
  if (content === 'light' || content === 'dark') return content;
  return 'light dark';
}

function writeMetaScheme(value: 'light dark' | 'light' | 'dark') {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute('content', value);
}

function getSystemScheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function getRenderedScheme(): 'light' | 'dark' {
  const meta = readMetaScheme();
  return meta === 'light dark' ? getSystemScheme() : meta;
}

export function ThemeToggle() {
  const prefersReducedMotion = useReducedMotion();
  const [spinCount, setSpinCount] = useState(0);

  useEffect(() => {
    const syncFromStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === 'light' || event.newValue === 'dark') {
        writeMetaScheme(event.newValue);
      } else {
        writeMetaScheme('light dark');
      }
    };

    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, []);

  const handleToggle = () => {
    const currentRendered = getRenderedScheme();
    const target: 'light' | 'dark' = currentRendered === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();

    try {
      if (target === system) {
        // Reverting to system preference — remove override instead of pinning it.
        localStorage.removeItem(STORAGE_KEY);
        writeMetaScheme('light dark');
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        writeMetaScheme(target);
      }
    } catch {
      writeMetaScheme(target === system ? 'light dark' : target);
    }

    setSpinCount((n) => n + 1);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="btn-secondary inline-flex h-10 w-10 items-center justify-center p-0"
      aria-label="Toggle color theme"
      title="Toggle light or dark mode"
    >
      <motion.span
        key={spinCount}
        className="inline-flex items-center justify-center"
        initial={prefersReducedMotion ? false : { rotate: -65, scale: 0.85 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Both states live in DOM; CSS hides the inactive one with zero JS flash */}
        <span className="theme-icon-dark items-center justify-center">
          <Moon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
          <span className="visually-hidden">Switch to dark theme</span>
        </span>
        <span className="theme-icon-light items-center justify-center">
          <Sun className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
          <span className="visually-hidden">Switch to light theme</span>
        </span>
      </motion.span>
    </button>
  );
}

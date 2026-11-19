'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LampDesk, Sun } from 'lucide-react';
import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState,
    useSyncExternalStore,
} from 'react';

export type ReadingTheme = 'day' | 'night';

interface ReadingThemeContextValue {
    theme: ReadingTheme;
    toggleTheme: (source?: 'pull' | 'button') => void;
}

const ReadingThemeContext = createContext<ReadingThemeContextValue>({
    theme: 'day',
    toggleTheme: () => {},
});

const STORAGE_KEY = 'nas-reading-theme';
const THEME_EVENT = 'nas:theme-store';

function readStoredTheme(): ReadingTheme {
    try {
        return window.localStorage.getItem(STORAGE_KEY) === 'night' ? 'night' : 'day';
    } catch {
        return 'day';
    }
}

function subscribeTheme(callback: () => void) {
    window.addEventListener(THEME_EVENT, callback);
    window.addEventListener('storage', callback);
    return () => {
        window.removeEventListener(THEME_EVENT, callback);
        window.removeEventListener('storage', callback);
    };
}

export function useReadingTheme() {
    return useContext(ReadingThemeContext);
}

export function ReadingThemeProvider({ children }: { children: ReactNode }) {
    const theme = useSyncExternalStore<ReadingTheme>(
        subscribeTheme,
        readStoredTheme,
        () => 'day',
    );
    const [toast, setToast] = useState<string | null>(null);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        document.documentElement.setAttribute('data-reading-theme', theme);
    }, [theme]);

    const toggleTheme = useCallback((source: 'pull' | 'button' = 'button') => {
        const current = readStoredTheme();
        const next: ReadingTheme = current === 'day' ? 'night' : 'day';
        document.documentElement.setAttribute('data-reading-theme', next);
        try {
            window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Ignore storage quota errors
        }
        window.dispatchEvent(new Event(THEME_EVENT));
        window.dispatchEvent(new CustomEvent('nas:theme-change', { detail: { theme: next } }));
        setToast(
            next === 'night'
                ? source === 'pull'
                    ? '夜灯书房已点亮 · 再下拉一次回到日光棉纸'
                    : '已切至夜灯书房 · 下拉右侧挂件也可开关'
                : '已回到日光棉纸',
        );
    }, []);

    useEffect(() => {
        const onPullToggle = () => toggleTheme('pull');
        window.addEventListener('nas:pull-lamp-toggle', onPullToggle);
        return () => window.removeEventListener('nas:pull-lamp-toggle', onPullToggle);
    }, [toggleTheme]);

    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(() => setToast(null), 2600);
        return () => window.clearTimeout(timer);
    }, [toast]);

    return (
        <ReadingThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}

            <AnimatePresence>
                {toast && (
                    <motion.div
                        role="status"
                        aria-live="polite"
                        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] inline-flex items-center gap-2 rounded-full border border-[#b89a68]/50 bg-[#20170f]/94 px-4 py-2 text-xs tracking-[0.06em] text-[#faf5e9] shadow-[0_14px_32px_-12px_rgba(0,0,0,0.45)] backdrop-blur-md pointer-events-none"
                    >
                        {theme === 'night' ? (
                            <LampDesk className="h-3.5 w-3.5 text-[#e3b566]" />
                        ) : (
                            <Sun className="h-3.5 w-3.5 text-[#e3b566]" />
                        )}
                        <span>{toast}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </ReadingThemeContext.Provider>
    );
}

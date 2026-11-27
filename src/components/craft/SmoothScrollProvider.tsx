'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';

interface LenisContextValue {
    scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
}

const LenisContext = createContext<LenisContextValue>({
    scrollTo: (target, offset = -90) => {
        if (typeof window === 'undefined') return;
        if (typeof target === 'number') {
            window.scrollTo({ top: target, behavior: 'smooth' });
            return;
        }
        const el =
            typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
        if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY + offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    },
});

export function useLenisScroll(): LenisContextValue {
    return useContext(LenisContext);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const lenisRef = useRef<Lenis | null>(null);

    useEffect(() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            document.documentElement.style.setProperty('--scroll-velocity', '0');
            return;
        }

        const lenis = new Lenis({
            lerp: 0.085,
            smoothWheel: true,
            wheelMultiplier: 0.94,
            touchMultiplier: 1.25,
            autoRaf: false,
            allowNestedScroll: true,
            stopInertiaOnNavigate: true,
        });
        lenisRef.current = lenis;

        let velocityTimer = 0;
        const offScroll = lenis.on('scroll', (instance) => {
            const clamped = Math.max(-2.5, Math.min(2.5, instance.velocity * 0.035));
            document.documentElement.style.setProperty('--scroll-velocity', clamped.toFixed(3));
            window.clearTimeout(velocityTimer);
            velocityTimer = window.setTimeout(() => {
                document.documentElement.style.setProperty('--scroll-velocity', '0');
            }, 140);
        });

        let rafId = 0;
        let running = !document.hidden;

        const loop = (time: number) => {
            if (!running) return;
            lenis.raf(time);
            rafId = window.requestAnimationFrame(loop);
        };

        const onVisibilityChange = () => {
            if (document.hidden) {
                running = false;
                window.cancelAnimationFrame(rafId);
                document.documentElement.style.setProperty('--scroll-velocity', '0');
            } else if (!running) {
                running = true;
                rafId = window.requestAnimationFrame(loop);
            }
        };

        document.addEventListener('visibilitychange', onVisibilityChange);
        if (running) {
            rafId = window.requestAnimationFrame(loop);
        }

        return () => {
            running = false;
            window.cancelAnimationFrame(rafId);
            window.clearTimeout(velocityTimer);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            offScroll();
            lenis.destroy();
            lenisRef.current = null;
            document.documentElement.style.setProperty('--scroll-velocity', '0');
        };
    }, []);

    useEffect(() => {
        if (!lenisRef.current) return;
        lenisRef.current.scrollTo(0, { immediate: true });
    }, [pathname]);

    const scrollTo = useCallback((target: string | number | HTMLElement, offset = -90) => {
        const lenis = lenisRef.current;
        if (lenis) {
            lenis.scrollTo(target, {
                offset,
                duration: 1.05,
                easing: (t) => 1 - Math.pow(1 - t, 4),
            });
            return;
        }
        if (typeof target === 'number') {
            window.scrollTo({ top: target, behavior: 'smooth' });
            return;
        }
        const el =
            typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
        if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY + offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    }, []);

    const value = useMemo(() => ({ scrollTo }), [scrollTo]);

    return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
}

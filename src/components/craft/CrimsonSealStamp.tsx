'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useCallback, useState, useSyncExternalStore } from 'react';
import { useStudyStudio } from './StudyStudioProvider';

interface CrimsonSealStampProps {
    slug: string;
}

const SEAL_EVENT = 'nas:seal-store';

/**
 * Tactile square vermilion seal stamp placed at the colophon of blog posts.
 * Pressing physically stamps the paper with an ink-bloom ring and persists locally.
 */
export function CrimsonSealStamp({ slug }: CrimsonSealStampProps) {
    const reduceMotion = useReducedMotion();
    const { playSound } = useStudyStudio();
    const storageKey = `nas-seal-${slug}`;
    const [justStamped, setJustStamped] = useState(false);

    const subscribe = useCallback((callback: () => void) => {
        window.addEventListener(SEAL_EVENT, callback);
        window.addEventListener('storage', callback);
        return () => {
            window.removeEventListener(SEAL_EVENT, callback);
            window.removeEventListener('storage', callback);
        };
    }, []);

    const getSnapshot = useCallback(() => {
        try {
            return window.localStorage.getItem(storageKey) || '';
        } catch {
            return '';
        }
    }, [storageKey]);

    const stampedDate = useSyncExternalStore(subscribe, getSnapshot, () => '');
    const stamped = Boolean(stampedDate);

    const handleStamp = () => {
        if (stamped) return;
        const today = new Date().toLocaleDateString('zh-CN');
        playSound('stamp', 1);
        setJustStamped(true);
        try {
            window.localStorage.setItem(storageKey, today);
        } catch {
            // Ignore storage errors
        }
        window.dispatchEvent(new Event(SEAL_EVENT));
        window.setTimeout(() => setJustStamped(false), 900);
    };

    return (
        <div className="my-12 pt-8 border-t border-[#b89a68]/30 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left">
                <p className="editorial-section-num text-xs tracking-[0.22em]">— 完 · COLOPHON —</p>
                <p className="mt-2 text-sm text-[#776653] leading-7">
                    {stamped
                        ? `已于 ${stampedDate} 留下一枚朱砂阅印。谢谢读到这里。`
                        : '如果这篇文字刚好对你有启发，可以顺手盖一枚红印。'}
                </p>
            </div>

            <div className="relative flex items-center justify-center">
                {justStamped && !reduceMotion && (
                    <motion.span
                        aria-hidden="true"
                        initial={{ scale: 0.55, opacity: 0.72 }}
                        animate={{ scale: 1.9, opacity: 0 }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className="pointer-events-none absolute h-16 w-16 rounded-md border-2 border-[#a12e22]"
                    />
                )}

                <motion.button
                    type="button"
                    onClick={handleStamp}
                    whileHover={reduceMotion || stamped ? undefined : { scale: 1.05, rotate: -2 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.9, rotate: -6 }}
                    animate={
                        stamped && !reduceMotion
                            ? { rotate: -4, scale: 1 }
                            : { rotate: 0, scale: 1 }
                    }
                    transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                    aria-pressed={stamped}
                    aria-label={stamped ? '已盖阅印' : '点击盖一枚朱砂红印'}
                    className={`relative h-[74px] w-[74px] rounded-[6px] flex flex-col items-center justify-center select-none transition-all duration-300 ${
                        stamped
                            ? 'border-[2.5px] border-[var(--crimson)] bg-[var(--crimson)]/10 text-[var(--crimson)] shadow-[inset_0_0_0_2px_rgba(161,46,34,0.22)] cursor-default'
                            : 'border-[1.5px] border-dashed border-[var(--crimson)]/60 bg-[#faf5e9]/60 text-[var(--crimson)]/80 hover:border-solid hover:border-[var(--crimson)] hover:bg-[var(--crimson)]/6 cursor-pointer'
                    }`}
                >
                    <span className="font-display text-2xl font-bold leading-none tracking-[0.06em]">
                        {stamped ? '阅' : '印'}
                    </span>
                    <span className="mt-1 text-[9px] tracking-[0.18em] uppercase opacity-80">
                        {stamped ? 'STAMPED' : '点击留印'}
                    </span>
                </motion.button>
            </div>
        </div>
    );
}

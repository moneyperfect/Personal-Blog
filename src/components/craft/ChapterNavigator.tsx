'use client';

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Compass, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLenisScroll } from './SmoothScrollProvider';

export interface ChapterItem {
    id: string;
    num: string;
    label: string;
}

interface ChapterNavigatorProps {
    chapters: ChapterItem[];
}

/**
 * Editorial Margin Room Index:
 * Desktop (`lg+`): quiet architectural numeral ticks pinned along the right margin,
 * never colliding with bottom footers or desk hardware.
 * Mobile (`< lg`): unobtrusive bottom-right corner dial instead of center-bottom pills.
 */
export function ChapterNavigator({ chapters }: ChapterNavigatorProps) {
    const [activeId, setActiveId] = useState(chapters[0]?.id ?? '');
    const [railHovered, setRailHovered] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const reduced = useReducedMotion();
    const { scrollTo } = useLenisScroll();

    const { scrollYProgress } = useScroll();
    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 180,
        damping: 30,
        restDelta: 0.001,
    });

    useEffect(() => {
        if (chapters.length === 0) return;

        const elements = chapters
            .map((ch) => document.getElementById(ch.id))
            .filter((el): el is HTMLElement => el !== null);
        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible[0]?.target.id) {
                    setActiveId(visible[0].target.id);
                }
            },
            {
                rootMargin: '-28% 0px -45% 0px',
                threshold: [0.05, 0.25, 0.55],
            }
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [chapters]);

    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMobileOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen]);

    if (chapters.length === 0) return null;

    const current = chapters.find((ch) => ch.id === activeId) ?? chapters[0];

    return (
        <>
            {/* Desktop (`lg+`): Architectural right-margin index rail */}
            <nav
                aria-label="页面章节索引"
                onMouseEnter={() => setRailHovered(true)}
                onMouseLeave={() => setRailHovered(false)}
                className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3 select-none"
            >
                <div className="relative flex flex-col items-end gap-3.5 pr-1">
                    {/* Delicate hairline progress thread along the right margin */}
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-[3px] top-1 bottom-1 w-px bg-[var(--brass-line)] opacity-60"
                    />
                    <motion.span
                        aria-hidden="true"
                        style={{ scaleY: smoothProgress, transformOrigin: '50% 0%' }}
                        className="pointer-events-none absolute right-[3px] top-1 bottom-1 w-[1.5px] bg-[var(--crimson)]"
                    />

                    {chapters.map((chapter) => {
                        const isActive = chapter.id === current.id;
                        return (
                            <button
                                key={chapter.id}
                                type="button"
                                onClick={() => {
                                    setActiveId(chapter.id);
                                    scrollTo(`#${chapter.id}`, -86);
                                }}
                                aria-label={`跳转至 ${chapter.num} ${chapter.label}`}
                                className="group relative flex items-center gap-2.5 pr-3 py-0.5 text-right cursor-pointer"
                            >
                                <span
                                    className={`font-serif text-[11.5px] tracking-[0.06em] transition-all duration-200 ${
                                        railHovered || isActive
                                            ? 'opacity-100 translate-x-0'
                                            : 'opacity-0 translate-x-1 pointer-events-none'
                                    } ${
                                        isActive
                                            ? 'font-semibold text-[var(--crimson)]'
                                            : 'text-[var(--muted)] group-hover:text-[var(--ink)]'
                                    }`}
                                >
                                    {chapter.label}
                                </span>

                                <span
                                    className={`font-mono text-[10px] tracking-[0.12em] tabular-nums transition-colors ${
                                        isActive
                                            ? 'font-semibold text-[var(--crimson)]'
                                            : 'text-[var(--muted)] opacity-70 group-hover:opacity-100 group-hover:text-[var(--ink)]'
                                    }`}
                                >
                                    {chapter.num}
                                </span>

                                <span
                                    aria-hidden="true"
                                    className={`h-[1.5px] rounded-full transition-all duration-200 ${
                                        isActive
                                            ? 'w-3.5 bg-[var(--crimson)]'
                                            : 'w-1.5 bg-[var(--brass)] opacity-55 group-hover:w-2.5 group-hover:opacity-90'
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>
            </nav>

            {/* Mobile (`< lg`): Quiet bottom-right circular compass dial */}
            <div className="lg:hidden fixed right-4 bottom-5 z-40 flex flex-col items-end">
                <AnimatePresence>
                    {mobileOpen && (
                        <motion.div
                            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
                            transition={{ duration: 0.2 }}
                            className="chapter-drawer dark-chapter-menu mb-2.5 w-[220px] rounded-xl border border-[color:var(--brass-line)] p-2 shadow-xl backdrop-blur-md"
                            role="menu"
                        >
                            <div className="mb-1.5 flex items-center justify-between border-b border-[color:var(--brass-line)] px-2 pb-1">
                                <span className="font-mono text-[9.5px] tracking-[0.2em] text-[var(--muted)]">
                                    INDEX
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setMobileOpen(false)}
                                    aria-label="收起章节目录"
                                    className="p-0.5 text-[var(--muted)] hover:text-[var(--ink)]"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </div>
                            <ul className="space-y-0.5">
                                {chapters.map((chapter) => {
                                    const isActive = chapter.id === current.id;
                                    return (
                                        <li key={chapter.id}>
                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={() => {
                                                    setActiveId(chapter.id);
                                                    setMobileOpen(false);
                                                    scrollTo(`#${chapter.id}`, -86);
                                                }}
                                                className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                                                    isActive
                                                        ? 'bg-[#a12e22]/12 font-medium text-[#a12e22]'
                                                        : 'text-[var(--ink-soft)]'
                                                }`}
                                            >
                                                <span>
                                                    <span className="mr-2 font-mono text-[10px] opacity-65">
                                                        {chapter.num}
                                                    </span>
                                                    {chapter.label}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </motion.div>
                    )}
                </AnimatePresence>

                <button
                    type="button"
                    onClick={() => setMobileOpen((v) => !v)}
                    aria-expanded={mobileOpen}
                    aria-label={`当前章节 ${current.num} ${current.label}，点击切换目录`}
                    className="chapter-pill flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--brass-line)] shadow-lg backdrop-blur-md"
                >
                    <Compass className="h-4 w-4 text-[var(--crimson)]" />
                </button>
            </div>
        </>
    );
}

'use client';

import {
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
    useVelocity,
} from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useState } from 'react';

/**
 * Reading bookmark shaped like a crimson ribbon unfurling along the margin,
 * tipped with an antique brass fob that gently sways with scroll velocity.
 */
export function RedThreadBookmark() {
    const reduceMotion = useReducedMotion();
    const { scrollYProgress, scrollY } = useScroll();
    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 180,
        damping: 26,
        restDelta: 0.001,
    });
    const scrollVelocity = useVelocity(scrollY);
    const fobSwingRaw = useTransform(scrollVelocity, [-2400, 0, 2400], [16, 0, -16]);
    const fobSwing = useSpring(fobSwingRaw, { stiffness: 140, damping: 14 });
    const [percent, setPercent] = useState(0);

    useMotionValueEvent(scrollYProgress, 'change', (latest) => {
        setPercent(Math.round(latest * 100));
    });

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: reduceMotion ? 'auto' : 'smooth',
        });
    };

    const threadHeight = useTransform(smoothProgress, [0, 1], ['12%', '100%']);

    return (
        <>
            {/* Mobile slim top crimson thread progress bar */}
            <div className="fixed top-0 left-0 right-0 z-[60] h-[2.5px] bg-[#b8a58a]/25 pointer-events-none lg:hidden">
                <motion.div
                    className="h-full origin-left bg-gradient-to-r from-[#8b231b] via-[#a92e22] to-[#b89a68]"
                    style={{ scaleX: smoothProgress }}
                />
            </div>

            {/* Desktop hanging crimson bookmark ribbon with brass weight */}
            <aside
                aria-label="阅读进度书签"
                className="hidden lg:flex fixed right-6 xl:right-10 top-28 bottom-24 z-30 flex-col items-center pointer-events-none"
            >
                <div className="relative flex-1 w-6 flex flex-col items-center">
                    {/* Faint recessed paper guide groove */}
                    <div className="w-[1px] h-full bg-[#b8a58a]/35" />

                    {/* Dynamic crimson ribbon */}
                    <motion.div
                        className="absolute top-0 w-[2.5px] rounded-full bg-gradient-to-b from-[#8b231b] to-[#b03125] shadow-[1px_2px_4px_rgba(102,66,30,0.22)] flex flex-col items-center justify-end"
                        style={{ height: threadHeight }}
                    >
                        {/* Brass weighted fob at the tip */}
                        <motion.button
                            type="button"
                            onClick={scrollToTop}
                            title="回到顶部"
                            aria-label={`当前阅读进度 ${percent}%，点击返回顶部`}
                            style={reduceMotion ? undefined : { rotate: fobSwing, transformOrigin: 'top center' }}
                            className="pointer-events-auto translate-y-3 group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-[#9d3023] cursor-pointer"
                        >
                            {/* Small brass ring */}
                            <span className="block h-2 w-2 rounded-full border-[1.5px] border-[#b89149] bg-[#f7f2e8]" />
                            {/* Weighted brass diamond tag */}
                            <span className="mt-[1px] flex h-8 w-8 items-center justify-center rounded-full border border-[#b89149]/80 bg-gradient-to-br from-[#fdf8ec] via-[#f1e4c9] to-[#d9be8c] text-[10px] font-serif font-semibold text-[#2a1f15] shadow-[0_6px_14px_-4px_rgba(74,47,20,0.34)] transition-transform duration-200 group-hover:scale-110">
                                {percent > 96 ? (
                                    <ArrowUp className="h-3.5 w-3.5 text-[#962e23]" />
                                ) : (
                                    <span className="tabular-nums">{percent}%</span>
                                )}
                            </span>
                        </motion.button>
                    </motion.div>
                </div>
            </aside>
        </>
    );
}

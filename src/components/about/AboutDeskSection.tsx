'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { ParallaxLayer, PluckableRedThread, TiltExhibitCard } from '@/components/craft';
import type { AboutDeskContent } from './types';

interface AboutDeskSectionProps {
    content: AboutDeskContent;
}

/**
 * Curated Desk / Marginalia exhibition section (Q1B).
 * Replaces literal charm-by-charm decoding with atmospheric, understated desk artifacts
 * arranged across opposing scroll-parallax planes.
 */
export default function AboutDeskSection({ content }: AboutDeskSectionProps) {
    const reduceMotion = useReducedMotion();
    const [quoteIndex, setQuoteIndex] = useState(0);
    const activeQuote = content.quotes[quoteIndex] ?? content.quotes[0];

    const cycleQuote = () => {
        setQuoteIndex((prev) => (prev + 1) % content.quotes.length);
    };

    return (
        <section className="space-y-7 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <span className="about-eyebrow">{content.eyebrow}</span>
                    <h2 className="about-section-heading">{content.title}</h2>
                    <p className="mt-2 text-[15px] leading-7 text-[#6d5f4f] max-w-xl">
                        {content.subtitle}
                    </p>
                </div>
            </div>

            {/* Asymmetric 2-column desk spread with staggered scroll parallax */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.95fr] gap-6 items-start">
                {/* Left parallax plane */}
                <ParallaxLayer offset={18} className="space-y-6">
                    {/* Interactive flip-quote bookmark card */}
                    <TiltExhibitCard maxTilt={2.8}>
                        <article className="relative p-7 sm:p-8 min-h-[238px] flex flex-col justify-between bg-[radial-gradient(circle_at_90%_12%,rgba(184,154,104,0.14),transparent_50%)]">
                            <div className="flex items-center justify-between gap-3">
                                <span className="editorial-section-num text-xs text-[#a12e22]">
                                    01 · MARGINALIA
                                </span>
                                <button
                                    type="button"
                                    onClick={cycleQuote}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#b89a68]/45 bg-[#faf5e9]/90 px-3 py-1 text-[11px] text-[#5d4f40] hover:border-[#a12e22] hover:text-[#962e23] transition-colors cursor-pointer"
                                >
                                    <RefreshCw className="h-3 w-3" />
                                    <span>翻一页 ({quoteIndex + 1}/{content.quotes.length})</span>
                                </button>
                            </div>

                            <div className="my-6 min-h-[108px] flex items-center">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={activeQuote.source}
                                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                                        className="space-y-3"
                                    >
                                        <blockquote className="font-display text-xl sm:text-2xl font-bold leading-snug text-[#20170f]">
                                            “{activeQuote.quote}”
                                        </blockquote>
                                        <p className="text-sm leading-7 text-[#6d5f4f]">
                                            {activeQuote.note}
                                        </p>
                                    </motion.div>
                                </AnimatePresence>
                            </div>

                            <div className="pt-3 border-t border-[#b89a68]/25 flex items-center justify-between text-xs text-[#8b7b69]">
                                <span>{activeQuote.source}</span>
                                <span className="h-1.5 w-1.5 rounded-full bg-[#a12e22]/75" />
                            </div>
                        </article>
                    </TiltExhibitCard>

                    {/* Rhythm & Body card */}
                    <TiltExhibitCard maxTilt={3.0}>
                        <article className="p-7 sm:p-8 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="editorial-section-num text-xs text-[#8b7b69]">
                                    03 · {content.rhythmLabel}
                                </span>
                                <span className="h-[1px] w-12 bg-[#b89a68]/55" />
                            </div>
                            <h3 className="text-xl font-bold text-[#20170f]">
                                {content.rhythmTitle}
                            </h3>
                            <p className="text-[15px] leading-8 text-[#5d4f40]">
                                {content.rhythmBody}
                            </p>
                        </article>
                    </TiltExhibitCard>
                </ParallaxLayer>

                {/* Right counter-parallax plane */}
                <ParallaxLayer offset={-16} className="space-y-6 lg:pt-8">
                    {/* Tools & Markets card */}
                    <TiltExhibitCard maxTilt={3.0}>
                        <article className="p-7 sm:p-8 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="editorial-section-num text-xs text-[#8b7b69]">
                                    02 · {content.craftLabel}
                                </span>
                                <span className="h-[1px] w-12 bg-[#b89a68]/55" />
                            </div>
                            <h3 className="text-xl font-bold text-[#20170f]">
                                {content.craftTitle}
                            </h3>
                            <p className="text-[15px] leading-8 text-[#5d4f40]">
                                {content.craftBody}
                            </p>
                        </article>
                    </TiltExhibitCard>

                    {/* Pinned cotton-paper off-screen note */}
                    <motion.aside
                        initial={reduceMotion ? false : { rotate: -1.6 }}
                        whileHover={reduceMotion ? undefined : { rotate: 0, y: -3 }}
                        transition={{ type: 'spring', stiffness: 210, damping: 16 }}
                        style={{ transformOrigin: '88% 8%' }}
                        className="cotton-note relative mt-6"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/assets/contact/red-thread-clip-v1.webp"
                            alt=""
                            aria-hidden="true"
                            width={60}
                            height={90}
                            className="cotton-note-clip !w-[58px] !h-[88px] !-top-[32px] !-right-[10px]"
                        />
                        <p className="cotton-note-eyebrow">04 · {content.noteLabel}</p>
                        <p className="mt-2 font-display text-lg sm:text-xl font-semibold leading-relaxed text-[#20170f]">
                            {content.noteBody}
                        </p>
                        <p className="mt-4 text-xs tracking-[0.12em] text-[#776653] text-right font-serif">
                            {content.noteSign}
                        </p>
                    </motion.aside>
                </ParallaxLayer>
            </div>

            <div className="pt-2">
                <PluckableRedThread />
            </div>
        </section>
    );
}

'use client';

import {
    AnimatePresence,
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
    type MotionValue,
} from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
    KineticText,
    PendulumPinCard,
    PluckableRedThread,
    TiltExhibitCard,
    useStudyStudio,
} from '@/components/craft';
import type { AboutDeskContent } from './types';

interface AboutDeskSectionProps {
    content: AboutDeskContent;
}

function WaveCaliperSvg({ progress }: { progress: MotionValue<number> }) {
    const reduced = useReducedMotion();
    const [phaseShift, setPhaseShift] = useState(0);
    const drawLen = useTransform(progress, [0.05, 0.72], [0.22, 1]);

    return (
        <div
            onPointerMove={(e) => {
                if (reduced) return;
                const rect = e.currentTarget.getBoundingClientRect();
                if (rect.width > 0) {
                    const nx = (e.clientX - rect.left) / rect.width - 0.5;
                    setPhaseShift(nx * 14);
                }
            }}
            onPointerLeave={() => setPhaseShift(0)}
            className="mt-5 rounded-lg border border-[#b89a68]/25 bg-[#f7f2e8]/65 px-3 py-2.5"
        >
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#8b7b69]">
                <span>CYCLE · 周期刻度</span>
                <span>{phaseShift === 0 ? '0.00 Hz' : `${(phaseShift * 0.12).toFixed(2)} φ`}</span>
            </div>
            <svg viewBox="0 0 260 44" className="h-9 w-full overflow-visible" aria-hidden="true">
                <line
                    x1="0"
                    y1="22"
                    x2="260"
                    y2="22"
                    stroke="rgba(184, 154, 104, 0.35)"
                    strokeDasharray="3 4"
                />
                <motion.path
                    d={`M 4 22 C ${34 + phaseShift} 6, ${64 - phaseShift} 6, 92 22 S ${150 + phaseShift} 38, 178 22 S ${234 - phaseShift} 6, 256 22`}
                    fill="none"
                    stroke="#a12e22"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    style={reduced ? undefined : { pathLength: drawLen }}
                />
                <circle cx="92" cy="22" r="2.6" fill="#b89a68" />
                <circle cx="178" cy="22" r="2.6" fill="#a12e22" />
            </svg>
        </div>
    );
}

function TennisBounceCanvas({ kickSignal }: { kickSignal: number }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const reduced = useReducedMotion();
    const kickRef = useRef(kickSignal);

    useEffect(() => {
        kickRef.current = kickSignal;
    }, [kickSignal]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 1;
        let height = 1;
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = Math.max(1, rect.width);
            height = Math.max(1, rect.height);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        let bx = 18;
        let by = 14;
        let vx = 82;
        let vy = -38;
        const gravity = 460;
        const radius = 5.5;
        const trail: Array<{ x: number; y: number }> = [];
        let lastKick = kickRef.current;

        const resetBall = () => {
            bx = 16;
            by = 12;
            vx = 92;
            vy = -52;
            trail.length = 0;
        };

        const renderStatic = () => {
            ctx.clearRect(0, 0, width, height);
            ctx.strokeStyle = 'rgba(184, 154, 104, 0.35)';
            ctx.beginPath();
            ctx.moveTo(8, height - 6);
            ctx.lineTo(width - 8, height - 6);
            ctx.stroke();

            ctx.fillStyle = '#9aa83d';
            ctx.beginPath();
            ctx.arc(width * 0.65, height - 12, radius, 0, Math.PI * 2);
            ctx.fill();
        };

        if (reduced) {
            renderStatic();
            window.addEventListener('resize', resize, { passive: true });
            return () => window.removeEventListener('resize', resize);
        }

        let rafId = 0;
        let running = !document.hidden;
        let lastTime = performance.now();

        const step = (now: number) => {
            if (!running) return;
            const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) * 0.001));
            lastTime = now;

            if (kickRef.current !== lastKick) {
                lastKick = kickRef.current;
                resetBall();
            }

            vy += gravity * dt;
            bx += vx * dt;
            by += vy * dt;

            const floorY = height - radius - 5;
            if (by > floorY) {
                by = floorY;
                vy = -Math.abs(vy) * 0.78;
                if (Math.abs(vy) < 42) vy = -125;
            }
            if (bx > width - radius - 6) {
                bx = width - radius - 6;
                vx = -Math.abs(vx);
            } else if (bx < radius + 6) {
                bx = radius + 6;
                vx = Math.abs(vx);
            }

            trail.push({ x: bx, y: by });
            if (trail.length > 20) trail.shift();

            ctx.clearRect(0, 0, width, height);

            // Baseline court line
            ctx.strokeStyle = 'rgba(184, 154, 104, 0.36)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(8, height - 4.5);
            ctx.lineTo(width - 8, height - 4.5);
            ctx.stroke();

            // Trajectory dots
            for (let i = 0; i < trail.length; i++) {
                const pt = trail[i];
                const alpha = ((i + 1) / trail.length) * 0.32;
                ctx.fillStyle = `rgba(161, 46, 34, ${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 1.4, 0, Math.PI * 2);
                ctx.fill();
            }

            // Tennis ball body + seam highlight
            ctx.fillStyle = '#9aa83d';
            ctx.beginPath();
            ctx.arc(bx, by, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#faf5e9';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(bx - 1.5, by, radius * 0.7, -0.7, 0.8);
            ctx.stroke();

            rafId = window.requestAnimationFrame(step);
        };

        const onVis = () => {
            if (document.hidden) {
                running = false;
                window.cancelAnimationFrame(rafId);
            } else if (!running) {
                running = true;
                lastTime = performance.now();
                rafId = window.requestAnimationFrame(step);
            }
        };

        window.addEventListener('resize', resize, { passive: true });
        document.addEventListener('visibilitychange', onVis);
        if (running) rafId = window.requestAnimationFrame(step);

        return () => {
            running = false;
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', onVis);
        };
    }, [reduced]);

    return (
        <div
            onClick={resetPlaceholder}
            title="点击重新发球"
            className="mt-5 cursor-pointer rounded-lg border border-[#b89a68]/25 bg-[#f7f2e8]/65 px-2.5 py-2"
        >
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#8b7b69]">
                <span>COURT · 发球轨迹</span>
                <span>COR 0.78</span>
            </div>
            <canvas ref={canvasRef} aria-hidden="true" className="block h-[50px] w-full" />
        </div>
    );

    function resetPlaceholder() {
        kickRef.current += 1;
    }
}

export default function AboutDeskSection({ content }: AboutDeskSectionProps) {
    const reduceMotion = useReducedMotion() ?? false;
    const { playSound } = useStudyStudio();
    const [quoteIndex, setQuoteIndex] = useState(0);
    const [tennisKick, setTennisKick] = useState(0);
    const [activeStation, setActiveStation] = useState('01');

    const activeQuote = content.quotes[quoteIndex] ?? content.quotes[0];
    const pinnedRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({
        target: pinnedRef,
        offset: ['start start', 'end end'],
    });
    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 130,
        damping: 26,
        restDelta: 0.001,
    });

    const trackX = useTransform(smoothProgress, [0.04, 0.96], ['0%', '-40%']);
    const watermarkX = useTransform(smoothProgress, [0, 1], ['-6%', '10%']);

    useMotionValueEvent(smoothProgress, 'change', (latest) => {
        const next =
            latest < 0.28 ? '01' : latest < 0.56 ? '02' : latest < 0.82 ? '03' : '04';
        if (next !== activeStation) setActiveStation(next);
    });

    const cycleQuote = () => {
        playSound('paper', 0.9);
        setQuoteIndex((prev) => (prev + 1) % content.quotes.length);
    };

    const renderMarginaliaCard = () => (
        <TiltExhibitCard maxTilt={2.6} className="h-full">
            <article
                data-loupe-tag="BOOKMARK"
                data-loupe-title="常翻的旧书"
                data-loupe-note="《沉思录》和《纳瓦尔宝典》翻得最旧，越焦虑的时候翻开越管用。"
                className="relative h-full p-7 sm:p-8 min-h-[250px] flex flex-col justify-between bg-[radial-gradient(circle_at_90%_12%,rgba(184,154,104,0.14),transparent_50%)] [perspective:900px]"
            >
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
                        <span>
                            翻一页 ({quoteIndex + 1}/{content.quotes.length})
                        </span>
                    </button>
                </div>

                <div className="my-5 min-h-[118px] flex items-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeQuote.source}
                            initial={
                                reduceMotion ? false : { opacity: 0, rotateY: -55 }
                            }
                            animate={{ opacity: 1, rotateY: 0 }}
                            exit={
                                reduceMotion ? undefined : { opacity: 0, rotateY: 55 }
                            }
                            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                            style={{ transformOrigin: 'left center' }}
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
    );

    const renderCraftCard = () => (
        <TiltExhibitCard maxTilt={2.8} className="h-full">
            <article
                data-loupe-tag="SIGNAL"
                data-loupe-title="关于周期与噪声"
                data-loupe-note="鼠标横着划过波形卡尺可以调相位；市场和做产品一样，关键是别被短周期噪声甩下车。"
                className="h-full p-7 sm:p-8 flex flex-col justify-between"
            >
                <div className="space-y-3">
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
                </div>
                <WaveCaliperSvg progress={smoothProgress} />
            </article>
        </TiltExhibitCard>
    );

    const renderRhythmCard = () => (
        <TiltExhibitCard maxTilt={2.8} className="h-full">
            <article
                onPointerEnter={() => setTennisKick((k) => k + 1)}
                data-loupe-tag="COURT"
                data-loupe-title="点击球场重新发球"
                data-loupe-note="写代码写到思路打结时，去打一小时网球往往比硬坐两小时更有用。"
                className="h-full p-7 sm:p-8 flex flex-col justify-between"
            >
                <div className="space-y-3">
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
                </div>
                <TennisBounceCanvas kickSignal={tennisKick} />
            </article>
        </TiltExhibitCard>
    );

    const renderNoteCard = () => (
        <PendulumPinCard restRotate={-1.8} pivotOrigin="88% 8%" className="h-full">
            <aside className="cotton-note relative h-full flex flex-col justify-between mt-3 lg:mt-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/assets/contact/red-thread-clip-v1.webp"
                    alt=""
                    aria-hidden="true"
                    width={60}
                    height={90}
                    className="cotton-note-clip !w-[58px] !h-[88px] !-top-[30px] !-right-[10px]"
                />
                <div>
                    <p className="cotton-note-eyebrow">04 · {content.noteLabel}</p>
                    <p className="mt-3 font-display text-lg sm:text-xl font-semibold leading-relaxed text-[#20170f]">
                        {content.noteBody}
                    </p>
                </div>
                <p className="mt-5 text-xs tracking-[0.12em] text-[#776653] text-right font-serif">
                    {content.noteSign}
                </p>
            </aside>
        </PendulumPinCard>
    );

    return (
        <section id="about-desk" className="relative pt-2">
            {/* Desktop (lg+): Pinned Horizontal Atelier Table */}
            <div ref={pinnedRef} className="relative hidden lg:block h-[225vh]">
                <div className="sticky top-[82px] flex h-[calc(100vh-110px)] min-h-[540px] max-h-[680px] flex-col justify-between overflow-x-clip py-3">
                    <div className="flex items-end justify-between gap-6">
                        <div>
                            <span className="about-eyebrow">{content.eyebrow}</span>
                            <KineticText as="h2" className="about-section-heading">
                                {content.title}
                            </KineticText>
                            <p className="mt-1.5 text-[15px] leading-7 text-[#6d5f4f] max-w-xl">
                                {content.subtitle}
                            </p>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 pb-1">
                            <span className="font-mono text-[11px] tracking-[0.22em] text-[#8b7b69]">
                                DESK PAN · {activeStation} / 04
                            </span>
                            <div className="h-[2px] w-36 overflow-hidden rounded-full bg-[#b89a68]/25">
                                <motion.div
                                    style={
                                        reduceMotion
                                            ? { scaleX: 1 }
                                            : { scaleX: smoothProgress, transformOrigin: '0% 50%' }
                                    }
                                    className="h-full w-full bg-[#a12e22]"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="relative flex-1 flex items-center overflow-x-clip">
                        <motion.span
                            aria-hidden="true"
                            style={reduceMotion ? undefined : { x: watermarkX }}
                            className="pointer-events-none select-none absolute left-0 top-1/2 -translate-y-1/2 font-serif text-[clamp(80px,11vw,148px)] font-bold tracking-[0.18em] text-[#20170f]/[0.035] whitespace-nowrap"
                        >
                            ATELIER · 案头
                        </motion.span>

                        <motion.div
                            style={reduceMotion ? undefined : { x: trackX }}
                            className="relative z-10 flex items-stretch gap-7 will-change-transform pr-10"
                        >
                            <div className="w-[410px] shrink-0">{renderMarginaliaCard()}</div>
                            <div className="w-[375px] shrink-0">{renderCraftCard()}</div>
                            <div className="w-[375px] shrink-0">{renderRhythmCard()}</div>
                            <div className="w-[360px] shrink-0 py-3">{renderNoteCard()}</div>
                        </motion.div>
                    </div>

                    <div className="pt-1">
                        <PluckableRedThread />
                    </div>
                </div>
            </div>

            {/* Mobile & Tablet (< lg): Calm editorial stack */}
            <div className="lg:hidden space-y-6">
                <div>
                    <span className="about-eyebrow">{content.eyebrow}</span>
                    <KineticText as="h2" className="about-section-heading">
                        {content.title}
                    </KineticText>
                    <p className="mt-2 text-[15px] leading-7 text-[#6d5f4f] max-w-xl">
                        {content.subtitle}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                    {renderMarginaliaCard()}
                    {renderCraftCard()}
                    {renderRhythmCard()}
                    {renderNoteCard()}
                </div>

                <div className="pt-2">
                    <PluckableRedThread />
                </div>
            </div>
        </section>
    );
}

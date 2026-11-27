'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import {
    KineticText,
    PaperImprint,
    ParallaxLayer,
    PluckableRedThread,
    TiltExhibitCard,
} from '@/components/craft';
import type { AboutHeroContent } from './types';

interface AboutHeroProps {
    content: AboutHeroContent;
}

function subscribeStudyClock(onStoreChange: () => void) {
    const id = window.setInterval(onStoreChange, 15000);
    return () => window.clearInterval(id);
}

function getStudyClockSnapshot(): string {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const h = now.getHours();
    const period = h < 6 ? '深夜' : h < 12 ? '清晨' : h < 18 ? '午后' : '傍晚';
    return `${hh}:${mm} · ${period}`;
}

function getStudyClockServerSnapshot(): string {
    return '22:40 · 书房';
}

function TopographicContourCanvas({
    mouseRef,
    reduced,
}: {
    mouseRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
    reduced: boolean;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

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

        const draw = (timeSec: number) => {
            ctx.clearRect(0, 0, width, height);
            const lines = 7;
            const steps = 28;
            const mx = mouseRef.current.x * width;
            const my = mouseRef.current.y * height;
            const active = mouseRef.current.active;

            for (let i = 0; i < lines; i++) {
                const ratio = (i + 1) / (lines + 1);
                const baseY = height * (0.18 + ratio * 0.72);
                ctx.beginPath();
                for (let s = 0; s <= steps; s++) {
                    const t = s / steps;
                    const x = t * width;
                    const wave =
                        Math.sin(t * 5.2 + i * 0.9 + timeSec * 0.45) * 9 +
                        Math.cos(t * 2.6 - i * 0.5 + timeSec * 0.25) * 6;
                    let pullY = 0;
                    if (active) {
                        const dx = x - mx;
                        const dy = baseY + wave - my;
                        const dist = Math.hypot(dx, dy);
                        if (dist < 130) {
                            const force = (1 - dist / 130) * 16;
                            pullY = (dy >= 0 ? 1 : -1) * force;
                        }
                    }
                    const y = baseY + wave + pullY;
                    if (s === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.strokeStyle = `rgba(184, 154, 104, ${0.11 + (i % 2) * 0.06})`;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        };

        if (reduced) {
            draw(0);
            window.addEventListener('resize', resize, { passive: true });
            return () => window.removeEventListener('resize', resize);
        }

        let rafId = 0;
        let running = !document.hidden;
        const start = performance.now();
        const tick = (now: number) => {
            if (!running) return;
            draw((now - start) * 0.001);
            rafId = window.requestAnimationFrame(tick);
        };

        const onVis = () => {
            if (document.hidden) {
                running = false;
                window.cancelAnimationFrame(rafId);
            } else if (!running) {
                running = true;
                rafId = window.requestAnimationFrame(tick);
            }
        };

        window.addEventListener('resize', resize, { passive: true });
        document.addEventListener('visibilitychange', onVis);
        if (running) rafId = window.requestAnimationFrame(tick);

        return () => {
            running = false;
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', onVis);
        };
    }, [mouseRef, reduced]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
        />
    );
}

export default function AboutHero({ content }: AboutHeroProps) {
    const reduceMotion = useReducedMotion() ?? false;
    const studyClock = useSyncExternalStore(
        subscribeStudyClock,
        getStudyClockSnapshot,
        getStudyClockServerSnapshot
    );
    const leftPills = content.floatingPills.slice(0, 3);
    const rightPills = content.floatingPills.slice(3, 6);
    const contourMouseRef = useRef({ x: 0.5, y: 0.5, active: false });
    const espressoCardRef = useRef<HTMLElement>(null);

    const handleEspressoPointerMove = (e: React.PointerEvent<HTMLElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        contourMouseRef.current = {
            x: lx / rect.width,
            y: ly / rect.height,
            active: true,
        };
        if (espressoCardRef.current) {
            espressoCardRef.current.style.setProperty('--card-mx', `${lx.toFixed(1)}px`);
            espressoCardRef.current.style.setProperty('--card-my', `${ly.toFixed(1)}px`);
            espressoCardRef.current.style.setProperty('--beam-opacity', '1');
        }
    };

    const handleEspressoPointerLeave = () => {
        contourMouseRef.current.active = false;
        if (espressoCardRef.current) {
            espressoCardRef.current.style.setProperty('--beam-opacity', '0');
        }
    };

    return (
        <section id="about-intro" className="about-hero-shell relative z-10">
            <ParallaxLayer
                offset={22}
                className="hidden md:block absolute top-4 -left-8 w-[210px] aspect-[6/5] opacity-55 -z-10 pointer-events-none"
            >
                <PaperImprint className="w-full h-full" />
            </ParallaxLayer>

            <header className="about-hero-header max-w-xl pr-24 sm:pr-44">
                <p className="editorial-section-num text-sm mb-3 flex items-center gap-3">
                    <span>03</span>
                    <span className="inline-block h-[1px] w-7 bg-[#b89a68]/70" />
                    <span className="font-serif tracking-[0.08em] text-[#776653]">关于</span>
                </p>
                <KineticText as="h1" className="page-title">
                    {content.pageTitle}
                </KineticText>
                <p className="page-description">{content.pageSubtitle}</p>
            </header>

            <div className="mt-8 sm:mt-10 mb-6">
                <PluckableRedThread />
            </div>

            {/* Naturalist-manuscript leader-line annotations around the avatar */}
            <div className="about-avatar-stage">
                <div className="about-leader-col about-leader-col--left">
                    {leftPills.map((item, idx) => (
                        <motion.div
                            key={item}
                            whileHover={reduceMotion ? undefined : { x: -5 }}
                            transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                            className={`about-leader-tag about-leader-tag--left ${
                                idx === 1 ? 'md:mr-3' : ''
                            }`}
                        >
                            <span className="about-leader-tag__text">{item}</span>
                            <span className="about-leader-tag__line" aria-hidden="true" />
                            <span className="about-leader-tag__pin" aria-hidden="true" />
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    whileHover={reduceMotion ? undefined : { scale: 1.03, rotate: -1.5 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 18 }}
                    data-loupe-tag="PORTRAIT"
                    data-loupe-title="书房主人"
                    data-loupe-note="平时话不多，但对真正上心的事会死磕到底。"
                    className="about-avatar-wrap"
                >
                    <div className="about-avatar-ring">
                        <Image
                            src={content.avatarSrc}
                            alt={content.avatarAlt}
                            fill
                            className="object-cover"
                            sizes="220px"
                            priority
                        />
                    </div>
                    <span className="about-avatar-seal" aria-hidden="true">
                        N
                    </span>
                </motion.div>

                <div className="about-leader-col about-leader-col--right">
                    {rightPills.map((item, idx) => (
                        <motion.div
                            key={item}
                            whileHover={reduceMotion ? undefined : { x: 5 }}
                            transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                            className={`about-leader-tag about-leader-tag--right ${
                                idx === 1 ? 'md:ml-3' : ''
                            }`}
                        >
                            <span className="about-leader-tag__pin" aria-hidden="true" />
                            <span className="about-leader-tag__line" aria-hidden="true" />
                            <span className="about-leader-tag__text">{item}</span>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Dual exhibition cards with subtle opposing scroll parallax */}
            <div className="about-hero-card-grid">
                <ParallaxLayer offset={12}>
                    <TiltExhibitCard maxTilt={3.0} brassSheen={false} className="h-full">
                        <article
                            ref={espressoCardRef}
                            onPointerMove={handleEspressoPointerMove}
                            onPointerLeave={handleEspressoPointerLeave}
                            data-loupe-tag="DRAFT · 删改稿"
                            data-loupe-title="最初的副标题"
                            data-loupe-note="最早想写的是『一个折腾 AI 和交易的普通人』，后来删掉了——把做出来的东西摆在桌面上更有说服力。"
                            className="about-card-espresso relative overflow-hidden h-full"
                        >
                            <TopographicContourCanvas
                                mouseRef={contourMouseRef}
                                reduced={reduceMotion}
                            />
                            <span aria-hidden="true" className="about-card-espresso-beam" />
                            <div className="relative z-10">
                                <span className="about-eyebrow about-eyebrow--light">
                                    {content.aboutKicker}
                                </span>
                                <h2 className="about-card-espresso__title">
                                    {content.aboutTitle}
                                </h2>
                                <p className="about-card-espresso__subtitle">
                                    {content.aboutSubtitle}
                                </p>
                            </div>
                        </article>
                    </TiltExhibitCard>
                </ParallaxLayer>

                <ParallaxLayer offset={-10}>
                    <TiltExhibitCard maxTilt={3.2} className="h-full">
                        <article
                            data-loupe-tag="CLOCK · 书房时刻"
                            data-loupe-title="为什么放一只时钟"
                            data-loupe-note="多数好想法和好代码都不是在催赶里写出来的，而是在安静的深夜慢慢磨出来的。"
                            className="about-card-cotton relative h-full"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <span className="about-eyebrow">{content.idealLabel}</span>
                                <span
                                    suppressHydrationWarning
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#b89a68]/35 bg-[#faf5e9]/70 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[#776653]"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 rounded-full bg-[#a12e22]"
                                    />
                                    {studyClock}
                                </span>
                            </div>
                            <h2 className="about-card-cotton__title">{content.idealHeadline}</h2>
                            <p className="about-card-cotton__body">{content.idealBody}</p>
                        </article>
                    </TiltExhibitCard>
                </ParallaxLayer>
            </div>
        </section>
    );
}

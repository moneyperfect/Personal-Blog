'use client';

import {
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'framer-motion';
import { ArrowUpRight, Code2, Home, Mail, Video } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState, useSyncExternalStore } from 'react';
import {
    KineticText,
    ParallaxLayer,
    PendulumPinCard,
    PluckableRedThread,
    ShadowBoxFrame,
    TiltExhibitCard,
} from '@/components/craft';
import IntjArchitectIllustration from './IntjArchitectIllustration';
import type { AboutPageContent } from './types';

interface AboutLifeModulesProps {
    locale: string;
    content: AboutPageContent;
}

const CHESS_OPENINGS = ['E4 → C5', 'D4 → NF6', 'NF3 → D5'];

function subscribeFinePointer(cb: () => void) {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
}

function getFinePointerSnapshot(): boolean {
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function getFinePointerServerSnapshot(): boolean {
    return false;
}

export default function AboutLifeModules({ locale, content }: AboutLifeModulesProps) {
    const reduceMotion = useReducedMotion() ?? false;
    const supportsHover = useSyncExternalStore(
        subscribeFinePointer,
        getFinePointerSnapshot,
        getFinePointerServerSnapshot
    );
    const canUseHoverMotion = supportsHover && !reduceMotion;

    const intjCardRef = useRef<HTMLDivElement>(null);
    const [isArtFocused, setIsArtFocused] = useState(false);
    const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
    const [parallax, setParallax] = useState({ x: 0, y: 0 });
    const [openingIndex, setOpeningIndex] = useState(0);

    const { scrollYProgress: blueprintProgress } = useScroll({
        target: intjCardRef,
        offset: ['start end', 'end start'],
    });
    const blueprintPathLength = useTransform(blueprintProgress, [0.15, 0.72], [0.1, 1]);

    useMotionValueEvent(blueprintProgress, 'change', (v) => {
        const nextIdx = v < 0.38 ? 0 : v < 0.64 ? 1 : 2;
        if (nextIdx !== openingIndex) setOpeningIndex(nextIdx);
    });

    const handleScenePointerMove = (e: React.PointerEvent<HTMLElement>) => {
        if (!canUseHoverMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        const clamp = (val: number, max: number) => Math.max(-max, Math.min(max, val));

        setEyeOffset({
            x: clamp(nx * 2.6, 2.6),
            y: clamp(ny * 2.2, 2.2),
        });
        setParallax({
            x: clamp(nx * 5.0, 5.0),
            y: clamp(ny * 4.0, 4.0),
        });
    };

    const handleScenePointerLeave = () => {
        setIsArtFocused(false);
        setEyeOffset({ x: 0, y: 0 });
        setParallax({ x: 0, y: 0 });
    };

    const profileLinks = [
        { key: 'home', href: `/${locale}`, label: '返回首页', icon: Home, external: false },
        {
            key: 'email',
            href: 'mailto:leizhen2046@gmail.com',
            label: '邮箱',
            icon: Mail,
            external: false,
        },
        {
            key: 'github',
            href: 'https://github.com/moneyperfect',
            label: 'GitHub',
            icon: Code2,
            external: true,
        },
        {
            key: 'douyin',
            href: 'https://v.douyin.com/BrWWZQDifn8/',
            label: '抖音',
            icon: Video,
            external: true,
        },
    ];

    return (
        <section className="space-y-8">
            {/* Chapter 04: INTJ Architect Blueprint + Shadow-Box Polaroid Portrait */}
            <div id="about-architect" className="about-personality-grid">
                <ParallaxLayer offset={12}>
                    <TiltExhibitCard maxTilt={2.6} className="h-full">
                        <article
                            ref={intjCardRef}
                            onPointerMove={handleScenePointerMove}
                            onPointerLeave={handleScenePointerLeave}
                            data-loupe-tag="ARCHITECT"
                            data-loupe-title="眼神与棋局"
                            data-loupe-note="他的视线会悄悄跟着你的鼠标移动；习惯先看三步之后的终局，再决定当下落哪颗子。"
                            className="about-personality-card h-full"
                        >
                            <span className="about-eyebrow">{content.personality.label}</span>
                            <div className="about-personality-card__content">
                                <div>
                                    <h3 className="about-personality-card__title">
                                        {content.personality.title}
                                    </h3>
                                    <p className="about-personality-card__code">
                                        {content.personality.code}
                                    </p>
                                    <p className="about-personality-card__note">
                                        {content.personality.notePrefix}
                                        <a
                                            href={content.personality.noteLinkHref}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {content.personality.noteLinkLabel}
                                        </a>
                                        {content.personality.noteSuffix}
                                    </p>
                                </div>

                                <div
                                    className={`about-personality-card__artScene ${
                                        isArtFocused ? 'is-calibrated' : ''
                                    }`}
                                    onMouseEnter={() => canUseHoverMotion && setIsArtFocused(true)}
                                    onMouseLeave={() => setIsArtFocused(false)}
                                >
                                    <div className="about-personality-card__grid" aria-hidden="true" />

                                    {/* Scroll-scrubbed tactical chessboard blueprint overlay */}
                                    <svg
                                        viewBox="0 0 260 260"
                                        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
                                        aria-hidden="true"
                                    >
                                        <motion.path
                                            d="M 118 206 Q 152 178 190 194 T 236 184"
                                            fill="none"
                                            stroke="#a12e22"
                                            strokeWidth="1.25"
                                            strokeDasharray="3.5 4"
                                            style={
                                                reduceMotion
                                                    ? undefined
                                                    : { pathLength: blueprintPathLength }
                                            }
                                        />
                                        <motion.path
                                            d="M 142 222 C 166 205, 192 214, 212 198"
                                            fill="none"
                                            stroke="#b89a68"
                                            strokeWidth="1.1"
                                            strokeDasharray="2.5 3.5"
                                            style={
                                                reduceMotion
                                                    ? undefined
                                                    : { pathLength: blueprintPathLength }
                                            }
                                        />
                                    </svg>

                                    <div className="about-personality-card__signal" aria-hidden="true">
                                        <span>INTJ</span>
                                        <span>{CHESS_OPENINGS[openingIndex]}</span>
                                    </div>

                                    <div className="about-personality-card__artInner">
                                        <IntjArchitectIllustration
                                            className="about-personality-card__illustration"
                                            eyeOffset={eyeOffset}
                                            parallax={parallax}
                                            piecesLifted={isArtFocused}
                                        />
                                    </div>
                                </div>
                            </div>
                        </article>
                    </TiltExhibitCard>
                </ParallaxLayer>

                <ParallaxLayer offset={-16} rotateFrom={2.4} rotateTo={-0.6}>
                    <div
                        data-loupe-tag="POLAROID"
                        data-loupe-title="可以拽着晃一晃"
                        data-loupe-note="这张相片是用右上角黄铜回形针别住的，按住左右轻拉，它会像真的挂画一样摆动。"
                        className="exhibit-card about-polaroid-stage h-full"
                    >
                        <PendulumPinCard restRotate={-1.2} pivotOrigin="86% 6%">
                            <figure className="about-polaroid-frame">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src="/assets/contact/red-thread-clip-v1.webp"
                                    alt=""
                                    aria-hidden="true"
                                    width={64}
                                    height={96}
                                    className="about-polaroid-clip"
                                />
                                <ShadowBoxFrame depth={10} className="about-polaroid-photo">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={content.personality.photoSrc}
                                        alt={content.personality.photoAlt}
                                        loading="eager"
                                        decoding="async"
                                        className="h-full w-full object-cover"
                                    />
                                </ShadowBoxFrame>
                                <figcaption className="about-polaroid-caption">
                                    <span>{content.personality.photoLabel}</span>
                                    <span>2026</span>
                                </figcaption>
                            </figure>
                        </PendulumPinCard>
                    </div>
                </ParallaxLayer>
            </div>

            {/* Chapter 05: Compact Works Strip + Closing Note */}
            <div id="about-works" className="space-y-4">
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <span className="about-eyebrow">SELECTED WORKS</span>
                        <KineticText as="h3" className="about-section-heading">
                            {content.worksTitle}
                        </KineticText>
                    </div>
                    <Link href={`/${locale}/projects`} className="text-link-craft text-sm">
                        <span>看看全部项目</span>
                        <ArrowUpRight className="h-4 w-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {content.works.map((work, idx) => {
                        const isHtml = work.href.endsWith('.html');
                        const CardLink = isHtml ? 'a' : Link;
                        return (
                            <TiltExhibitCard key={work.title} maxTilt={3.2} className="h-full">
                                <CardLink
                                    href={work.href}
                                    className="group p-6 flex flex-col justify-between h-full min-h-[164px]"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <span className="editorial-section-num text-xs text-[#a12e22]">
                                                {String(idx + 1).padStart(2, '0')} · {work.meta}
                                            </span>
                                            <ArrowUpRight className="h-4 w-4 text-[#8b7b69] group-hover:text-[#a12e22] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                        </div>
                                        <h4 className="text-lg font-bold text-[#20170f] group-hover:text-[#962e23] transition-colors">
                                            {work.title}
                                        </h4>
                                        <p className="mt-2 text-sm leading-6 text-[#6d5f4f]">
                                            {work.summary}
                                        </p>
                                    </div>
                                </CardLink>
                            </TiltExhibitCard>
                        );
                    })}
                </div>
            </div>

            <PluckableRedThread />

            {/* Concise Closing Note */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-5">
                <TiltExhibitCard maxTilt={2.2}>
                    <article className="p-7 sm:p-8 space-y-4">
                        <span className="about-eyebrow">{content.info.aboutTitle}</span>
                        <div className="space-y-3.5 text-[15.5px] leading-8 text-[#4e4236]">
                            {content.info.aboutParagraphs.map((paragraph) => (
                                <p key={paragraph}>{paragraph}</p>
                            ))}
                        </div>
                    </article>
                </TiltExhibitCard>

                <TiltExhibitCard maxTilt={2.6}>
                    <article className="p-7 sm:p-8 flex flex-col justify-between gap-6 h-full">
                        <div>
                            <span className="about-eyebrow">{content.info.currentTitle}</span>
                            <p className="mt-2.5 text-base font-semibold leading-7 text-[#20170f]">
                                {content.info.currentBody}
                            </p>
                        </div>

                        <div className="pt-5 border-t border-[#b89a68]/30">
                            <span className="about-eyebrow">{content.info.educationTitle}</span>
                            <p className="mt-2.5 text-[15px] leading-7 text-[#5d4f40]">
                                {content.info.educationBody}
                            </p>
                        </div>
                    </article>
                </TiltExhibitCard>
            </div>

            {/* Profile links */}
            <div className="about-link-row" aria-label="个人链接">
                {profileLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                        <a
                            key={item.key}
                            href={item.href}
                            target={item.external ? '_blank' : undefined}
                            rel={item.external ? 'noreferrer' : undefined}
                            className="about-link-icon"
                        >
                            <Icon />
                            <span>{item.label}</span>
                        </a>
                    );
                })}
            </div>
        </section>
    );
}

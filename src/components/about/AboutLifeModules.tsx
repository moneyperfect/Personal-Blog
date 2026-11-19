'use client';

import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Code2, Home, Mail, Video } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ParallaxLayer, PluckableRedThread, TiltExhibitCard } from '@/components/craft';
import IntjArchitectIllustration from './IntjArchitectIllustration';
import type { AboutPageContent } from './types';

interface AboutLifeModulesProps {
    locale: string;
    content: AboutPageContent;
}

export default function AboutLifeModules({ locale, content }: AboutLifeModulesProps) {
    const reduceMotion = useReducedMotion();
    const artControls = useAnimationControls();
    const [isArtFocused, setIsArtFocused] = useState(false);
    const [supportsHover, setSupportsHover] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
        const sync = () => setSupportsHover(mediaQuery.matches);
        sync();
        mediaQuery.addEventListener('change', sync);
        return () => mediaQuery.removeEventListener('change', sync);
    }, []);

    const canUseHoverMotion = supportsHover && !reduceMotion;

    const handleArtHoverStart = () => {
        if (!canUseHoverMotion) return;
        setIsArtFocused(true);
        void artControls.start({
            rotate: 4.5,
            x: 4,
            y: 6,
            scale: 1.02,
            transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
        });
    };

    const handleArtHoverEnd = () => {
        setIsArtFocused(false);
        if (!canUseHoverMotion) return;
        void artControls.start({
            rotate: 0,
            x: 0,
            y: 0,
            scale: 1,
            transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
        });
    };

    const profileLinks = [
        { key: 'home', href: `/${locale}`, label: '返回首页', icon: Home, external: false },
        { key: 'email', href: 'mailto:leizhen2046@gmail.com', label: '邮箱', icon: Mail, external: false },
        { key: 'github', href: 'https://github.com/moneyperfect', label: 'GitHub', icon: Code2, external: true },
        { key: 'douyin', href: 'https://v.douyin.com/BrWWZQDifn8/', label: '抖音', icon: Video, external: true },
    ];

    return (
        <section className="space-y-8">
            {/* INTJ Manuscript + Parallax Polaroid Portrait */}
            <div className="about-personality-grid">
                <ParallaxLayer offset={12}>
                    <TiltExhibitCard maxTilt={2.6} className="h-full">
                        <article className="about-personality-card h-full">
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
                                    onMouseEnter={handleArtHoverStart}
                                    onMouseLeave={handleArtHoverEnd}
                                >
                                    <div className="about-personality-card__grid" aria-hidden="true" />
                                    <div className="about-personality-card__signal" aria-hidden="true">
                                        <span>INTJ</span>
                                        <span>STRATEGY</span>
                                    </div>
                                    <motion.div
                                        className="about-personality-card__artInner"
                                        initial={{ rotate: 0, x: 0, y: 0, scale: 1 }}
                                        animate={artControls}
                                        style={
                                            canUseHoverMotion
                                                ? { transformOrigin: '72% 86%' }
                                                : undefined
                                        }
                                    >
                                        <IntjArchitectIllustration className="about-personality-card__illustration" />
                                    </motion.div>
                                </div>
                            </div>
                        </article>
                    </TiltExhibitCard>
                </ParallaxLayer>

                <ParallaxLayer offset={-16} rotateFrom={2.4} rotateTo={-0.6}>
                    <div className="exhibit-card about-polaroid-stage h-full">
                        <motion.figure
                            whileHover={reduceMotion ? undefined : { rotate: -1.2, y: -3 }}
                            transition={{ type: 'spring', stiffness: 210, damping: 15 }}
                            style={{ transformOrigin: '86% 6%' }}
                            className="about-polaroid-frame"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="/assets/contact/red-thread-clip-v1.webp"
                                alt=""
                                aria-hidden="true"
                                width={64}
                                height={96}
                                className="about-polaroid-clip"
                            />
                            <div className="about-polaroid-photo">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={content.personality.photoSrc}
                                    alt={content.personality.photoAlt}
                                    loading="eager"
                                    decoding="async"
                                />
                            </div>
                            <figcaption className="about-polaroid-caption">
                                <span>{content.personality.photoLabel}</span>
                                <span>2026</span>
                            </figcaption>
                        </motion.figure>
                    </div>
                </ParallaxLayer>
            </div>

            {/* Compact Works Strip */}
            <div className="space-y-4">
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <span className="about-eyebrow">SELECTED WORKS</span>
                        <h3 className="about-section-heading">{content.worksTitle}</h3>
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

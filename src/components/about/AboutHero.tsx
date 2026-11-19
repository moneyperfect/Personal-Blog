'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import {
    PaperImprint,
    ParallaxLayer,
    PluckableRedThread,
    TiltExhibitCard,
} from '@/components/craft';
import type { AboutHeroContent } from './types';

interface AboutHeroProps {
    content: AboutHeroContent;
}

export default function AboutHero({ content }: AboutHeroProps) {
    const reduceMotion = useReducedMotion();
    const leftPills = content.floatingPills.slice(0, 3);
    const rightPills = content.floatingPills.slice(3, 6);

    return (
        <section className="about-hero-shell relative z-10">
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
                <h1 className="page-title">{content.pageTitle}</h1>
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
                        <article className="about-card-espresso h-full">
                            <span className="about-eyebrow about-eyebrow--light">
                                {content.aboutKicker}
                            </span>
                            <h2 className="about-card-espresso__title">{content.aboutTitle}</h2>
                            <p className="about-card-espresso__subtitle">{content.aboutSubtitle}</p>
                        </article>
                    </TiltExhibitCard>
                </ParallaxLayer>

                <ParallaxLayer offset={-10}>
                    <TiltExhibitCard maxTilt={3.2} className="h-full">
                        <article className="about-card-cotton h-full">
                            <span className="about-eyebrow">{content.idealLabel}</span>
                            <h2 className="about-card-cotton__title">{content.idealHeadline}</h2>
                            <p className="about-card-cotton__body">{content.idealBody}</p>
                        </article>
                    </TiltExhibitCard>
                </ParallaxLayer>
            </div>
        </section>
    );
}

'use client';

import Image from 'next/image';
import type { AboutHeroContent } from './types';

interface AboutHeroProps {
    content: AboutHeroContent;
}

export default function AboutHero({ content }: AboutHeroProps) {
    const leftPills = content.floatingPills.slice(0, 3);
    const rightPills = content.floatingPills.slice(3, 6);

    return (
        <section className="about-hero-shell">
            <div className="about-avatar-area">
                <div className="about-avatar-pills about-avatar-pills--left">
                    {leftPills.map((item) => (
                        <span
                            key={item}
                            className="about-bubble-pill"
                        >
                            {item}
                        </span>
                    ))}
                </div>

                <div className="about-avatar-wrap about-hover-spring">
                    <div className="about-avatar-ring">
                        <Image
                            src={content.avatarSrc}
                            alt={content.avatarAlt}
                            fill
                            className="object-cover"
                            sizes="240px"
                            priority
                        />
                    </div>
                    <span className="about-avatar-online" />
                </div>

                <div className="about-avatar-pills about-avatar-pills--right">
                    {rightPills.map((item) => (
                        <span
                            key={item}
                            className="about-bubble-pill"
                        >
                            {item}
                        </span>
                    ))}
                </div>
            </div>

            <h1 className="about-page-title">{content.pageTitle}</h1>

            <div className="about-hero-card-grid">
                <article className="about-bento-card about-hover-spring about-card-dark">
                    <span className="about-eyebrow about-eyebrow--light">{content.aboutKicker}</span>
                    <h2 className="about-card-dark__title">{content.aboutTitle}</h2>
                    <p className="about-card-dark__subtitle">{content.aboutSubtitle}</p>
                </article>

                <article className="about-bento-card about-hover-spring about-card-ideal">
                    <span className="about-eyebrow">{content.idealLabel}</span>
                    <h2 className="about-card-ideal__headline">{content.idealHeadline}</h2>
                    <p className="about-card-ideal__body">{content.idealBody}</p>
                </article>
            </div>
        </section>
    );
}

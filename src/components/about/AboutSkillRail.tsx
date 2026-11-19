'use client';

import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { TiltExhibitCard } from '@/components/craft';
import { techStack } from './techStack';
import type { AboutSkillContent } from './types';

interface AboutSkillRailProps {
    content: AboutSkillContent;
}

/**
 * Monochrome Letterpress Toolbox (replaces colorful SaaS marquee) + Red-Thread Timeline.
 * Icons rest in calm sepia/brass letterpress ink and bloom into subtle brand tint
 * with a concise personal usage note when hovered or tapped.
 */
export default function AboutSkillRail({ content }: AboutSkillRailProps) {
    const reduceMotion = useReducedMotion();
    const [activeTool, setActiveTool] = useState<string>(techStack[0].label);

    const selectedEntry = techStack.find((t) => t.label === activeTool) ?? techStack[0];

    return (
        <section className="about-skill-row">
            <TiltExhibitCard maxTilt={2.4} brassSheen={false} className="h-full">
                <article className="about-skill-card h-full">
                    <span className="about-eyebrow">{content.label}</span>
                    <h2 className="about-section-heading">{content.title}</h2>
                    <p className="about-skill-summary">{content.summary}</p>

                    {/* Static gallery-grade monochrome letterpress specimen tray */}
                    <div className="about-letterpress-grid" role="list" aria-label="常用工具列表">
                        {techStack.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTool === item.label;
                            return (
                                <button
                                    key={item.label}
                                    type="button"
                                    onMouseEnter={() => setActiveTool(item.label)}
                                    onFocus={() => setActiveTool(item.label)}
                                    onClick={() => setActiveTool(item.label)}
                                    aria-pressed={isActive}
                                    className={`about-letterpress-tile ${
                                        isActive ? 'is-active' : ''
                                    }`}
                                    style={{ '--skill-brand': item.color } as CSSProperties}
                                >
                                    <span className="about-letterpress-tile__icon" aria-hidden="true">
                                        <Icon />
                                    </span>
                                    <span className="about-letterpress-tile__label">
                                        {item.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Concise brass-bordered usage caption bar */}
                    <div className="about-letterpress-caption" role="status" aria-live="polite">
                        <span className="about-letterpress-caption__name">
                            {selectedEntry.label}
                        </span>
                        <span className="about-letterpress-caption__sep" aria-hidden="true">
                            —
                        </span>
                        <span className="about-letterpress-caption__note">
                            {selectedEntry.note}
                        </span>
                    </div>
                </article>
            </TiltExhibitCard>

            <TiltExhibitCard maxTilt={2.8} className="h-full">
                <article className="about-career-card h-full">
                    <span className="about-eyebrow">{content.careerLabel}</span>
                    <h2 className="about-section-heading">{content.careerTitle}</h2>

                    <div className="about-career-list">
                        {content.careerTimeline.map((item) => (
                            <div
                                key={item.date}
                                className="about-career-entry"
                                style={{ '--career-progress': item.progress } as CSSProperties}
                            >
                                <div className="about-career-entry__bead" />
                                <div className="about-career-entry__copy">
                                    <div className="about-career-entry__date">{item.date}</div>
                                    <div className="about-career-entry__title">{item.title}</div>
                                    <p>{item.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="about-career-progress">
                        <span className="about-career-progress__legend">
                            {content.careerLegend}
                        </span>
                        <div className="about-career-progress__line">
                            <div className="about-career-progress__rail" />
                            {content.careerTimeline.map((item) => (
                                <motion.span
                                    key={item.date}
                                    whileHover={reduceMotion ? undefined : { scale: 1.35 }}
                                    transition={{ type: 'spring', stiffness: 320, damping: 14 }}
                                    className="about-career-progress__bead"
                                    style={{ '--career-progress': item.progress } as CSSProperties}
                                    title={`${item.date} · ${item.title}`}
                                />
                            ))}
                        </div>
                        <div className="about-career-years">
                            <span>{content.careerStart}</span>
                            <span>{content.careerEnd}</span>
                        </div>
                    </div>
                </article>
            </TiltExhibitCard>
        </section>
    );
}

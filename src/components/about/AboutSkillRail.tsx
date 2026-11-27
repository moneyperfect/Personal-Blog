'use client';

import type { CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef, useState } from 'react';
import { TiltExhibitCard } from '@/components/craft';
import { techStack } from './techStack';
import type { AboutSkillContent } from './types';

interface AboutSkillRailProps {
    content: AboutSkillContent;
}

/**
 * Monochrome Letterpress Toolbox with continuous border lightfield +
 * Draggable Red-Thread Brass Bead Timeline.
 */
export default function AboutSkillRail({ content }: AboutSkillRailProps) {
    const reduceMotion = useReducedMotion() ?? false;
    const [activeTool, setActiveTool] = useState<string>(techStack[0].label);
    const [beadRatio, setBeadRatio] = useState<number>(0.18);
    const [draggingBead, setDraggingBead] = useState(false);

    const gridRef = useRef<HTMLDivElement>(null);
    const threadRef = useRef<HTMLDivElement>(null);

    const selectedEntry = techStack.find((t) => t.label === activeTool) ?? techStack[0];
    const timelineLen = Math.max(1, content.careerTimeline.length);
    const activeMilestoneIdx = Math.min(
        timelineLen - 1,
        Math.max(0, Math.floor(beadRatio * timelineLen))
    );

    const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (reduceMotion) return;
        const grid = gridRef.current;
        if (!grid) return;
        const tiles = grid.querySelectorAll<HTMLElement>('.about-letterpress-tile');
        tiles.forEach((tile) => {
            const rect = tile.getBoundingClientRect();
            tile.style.setProperty('--tile-mx', `${(e.clientX - rect.left).toFixed(1)}px`);
            tile.style.setProperty('--tile-my', `${(e.clientY - rect.top).toFixed(1)}px`);
            tile.style.setProperty('--tile-light-opacity', '1');
        });
    };

    const handleGridPointerLeave = () => {
        const grid = gridRef.current;
        if (!grid) return;
        const tiles = grid.querySelectorAll<HTMLElement>('.about-letterpress-tile');
        tiles.forEach((tile) => {
            tile.style.setProperty('--tile-light-opacity', '0');
        });
    };

    const updateBeadFromPointer = (clientX: number) => {
        const track = threadRef.current;
        if (!track) return;
        const rect = track.getBoundingClientRect();
        if (rect.width <= 0) return;
        const raw = (clientX - rect.left) / rect.width;
        const clamped = Math.max(0.06, Math.min(0.94, raw));
        setBeadRatio(clamped);
    };

    const beadSvgX = 8 + beadRatio * 304;
    const threadSag = draggingBead ? 23 : 17.5;

    return (
        <section id="about-toolbox" className="about-skill-row">
            <TiltExhibitCard maxTilt={2.4} brassSheen={false} className="h-full">
                <article
                    data-loupe-tag="WORKBENCH"
                    data-loupe-title="挑工具的唯一标准"
                    data-loupe-note="顺手、少打扰、能把脑子里的念头尽快变成能跑出来的东西。"
                    className="about-skill-card h-full"
                >
                    <span className="about-eyebrow">{content.label}</span>
                    <h2 className="about-section-heading">{content.title}</h2>
                    <p className="about-skill-summary">{content.summary}</p>

                    {/* Gallery-grade monochrome letterpress tray with unified radial lightfield */}
                    <div
                        ref={gridRef}
                        onPointerMove={handleGridPointerMove}
                        onPointerLeave={handleGridPointerLeave}
                        className="about-letterpress-grid"
                        role="list"
                        aria-label="常用工具列表"
                    >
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
                                    className={`about-letterpress-tile active:translate-y-[2px] ${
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

                    {/* Concise brass-bordered usage caption bar with crisp crossfade */}
                    <div className="about-letterpress-caption" role="status" aria-live="polite">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={selectedEntry.label}
                                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                className="flex flex-wrap items-baseline gap-2.5"
                            >
                                <span className="about-letterpress-caption__name">
                                    {selectedEntry.label}
                                </span>
                                <span className="about-letterpress-caption__sep" aria-hidden="true">
                                    —
                                </span>
                                <span className="about-letterpress-caption__note">
                                    {selectedEntry.note}
                                </span>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </article>
            </TiltExhibitCard>

            <TiltExhibitCard maxTilt={2.8} className="h-full">
                <article
                    data-loupe-tag="TIMELINE"
                    data-loupe-title="为什么用红线串起时间"
                    data-loupe-note="回头看很多弯路其实都连在一根线上——拖动下面那颗铜珠，拨一下这两年的转折点。"
                    className="about-career-card h-full flex flex-col justify-between"
                >
                    <div>
                        <span className="about-eyebrow">{content.careerLabel}</span>
                        <h2 className="about-section-heading">{content.careerTitle}</h2>

                        <div className="about-career-list">
                            {content.careerTimeline.map((item, idx) => {
                                const isActive = idx === activeMilestoneIdx;
                                const presetRatio = timelineLen > 1 ? 0.18 + idx * 0.7 : 0.5;
                                return (
                                    <button
                                        key={item.date}
                                        type="button"
                                        onClick={() => setBeadRatio(presetRatio)}
                                        className={`about-career-entry w-full text-left transition-colors rounded-lg p-2 -mx-2 cursor-pointer ${
                                            isActive
                                                ? 'is-highlighted bg-[#a12e22]/[0.045]'
                                                : 'opacity-78 hover:opacity-100'
                                        }`}
                                        style={{ '--career-progress': item.progress } as CSSProperties}
                                    >
                                        <div
                                            className={`about-career-entry__bead ${
                                                isActive ? 'is-highlighted' : ''
                                            }`}
                                        />
                                        <div className="about-career-entry__copy">
                                            <div className="about-career-entry__date">{item.date}</div>
                                            <div className="about-career-entry__title">
                                                {item.title}
                                            </div>
                                            <p>{item.description}</p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="about-career-progress">
                        <div className="flex items-center justify-between gap-2">
                            <span className="about-career-progress__legend">
                                {content.careerLegend}
                            </span>
                            <span className="font-mono text-[10px] tracking-[0.14em] text-[#a12e22]">
                                拨动铜珠 · 切换节点
                            </span>
                        </div>

                        <div
                            ref={threadRef}
                            role="slider"
                            tabIndex={0}
                            aria-label="时间轴红线铜珠滑块"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.round(beadRatio * 100)}
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowLeft') setBeadRatio((r) => Math.max(0.06, r - 0.12));
                                if (e.key === 'ArrowRight') setBeadRatio((r) => Math.min(0.94, r + 0.12));
                            }}
                            onPointerDown={(e) => {
                                setDraggingBead(true);
                                updateBeadFromPointer(e.clientX);
                                e.currentTarget.setPointerCapture(e.pointerId);
                            }}
                            onPointerMove={(e) => {
                                if (!draggingBead) return;
                                updateBeadFromPointer(e.clientX);
                            }}
                            onPointerUp={(e) => {
                                setDraggingBead(false);
                                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                                    e.currentTarget.releasePointerCapture(e.pointerId);
                                }
                            }}
                            onPointerCancel={() => setDraggingBead(false)}
                            className="relative mt-2 h-8 w-full cursor-ew-resize select-none touch-none"
                        >
                            <svg
                                viewBox="0 0 320 32"
                                preserveAspectRatio="none"
                                className="h-full w-full overflow-visible"
                                aria-hidden="true"
                            >
                                <path
                                    d={`M 8 15 Q ${beadSvgX.toFixed(1)} ${threadSag.toFixed(1)} 312 15`}
                                    fill="none"
                                    stroke="#a12e22"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                                {content.careerTimeline.map((item, idx) => {
                                    const mx = timelineLen > 1 ? 8 + (0.18 + idx * 0.7) * 304 : 160;
                                    return (
                                        <circle
                                            key={item.date}
                                            cx={mx}
                                            cy="15.5"
                                            r="3"
                                            fill="#faf5e9"
                                            stroke="#b89a68"
                                            strokeWidth="1.5"
                                        />
                                    );
                                })}
                            </svg>

                            <span
                                style={{ left: `${(beadRatio * 100).toFixed(2)}%` }}
                                className={`pointer-events-none absolute top-[15px] -translate-x-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-[#faf5e9] shadow transition-transform ${
                                    draggingBead
                                        ? 'scale-125 bg-[#a12e22]'
                                        : 'bg-[#b89a68] hover:scale-110'
                                }`}
                            />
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

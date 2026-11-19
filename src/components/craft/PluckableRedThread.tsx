'use client';

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useId, useRef } from 'react';

interface PluckableRedThreadProps {
    className?: string;
    label?: string;
    interactive?: boolean;
}

/**
 * Elastic crimson woven thread divider that bends toward the pointer,
 * vibrates back like a plucked string when released, and sends a physical
 * resonance nudge to the hanging 3D charm above.
 */
export function PluckableRedThread({
    className = '',
    label,
    interactive = true,
}: PluckableRedThreadProps) {
    const uid = useId().replace(/:/g, '');
    const gradientId = `red-thread-weave-${uid}`;
    const containerRef = useRef<HTMLDivElement | null>(null);
    const lastPeakRef = useRef(0);
    const reduceMotion = useReducedMotion();
    const pullX = useMotionValue(50);
    const pullY = useMotionValue(0);

    const springX = useSpring(pullX, { stiffness: 260, damping: 22 });
    const springY = useSpring(pullY, { stiffness: 320, damping: 11, mass: 0.7 });

    const pathD = useTransform([springX, springY], ([x, y]: number[]) => {
        const cx = (x / 100) * 1000;
        const cy = 22 + y;
        return `M 0 22 Q ${cx.toFixed(1)} ${cy.toFixed(1)} 1000 22`;
    });

    const shadowD = useTransform([springX, springY], ([x, y]: number[]) => {
        const cx = (x / 100) * 1000;
        const cy = 27 + y * 1.08;
        return `M 0 26 Q ${cx.toFixed(1)} ${cy.toFixed(1)} 1000 26`;
    });

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!interactive || reduceMotion || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const relX = ((e.clientX - rect.left) / rect.width) * 100;
        const relY = e.clientY - (rect.top + rect.height / 2);
        const clampedY = Math.max(-18, Math.min(18, relY * 0.95));
        pullX.set(Math.max(8, Math.min(92, relX)));
        pullY.set(clampedY);
        if (Math.abs(clampedY) > Math.abs(lastPeakRef.current)) {
            lastPeakRef.current = clampedY;
        }
    };

    const handlePointerLeave = () => {
        if (!reduceMotion && Math.abs(lastPeakRef.current) > 4) {
            window.dispatchEvent(
                new CustomEvent('nas:thread-pluck', {
                    detail: { impulse: lastPeakRef.current / 18 },
                }),
            );
        }
        lastPeakRef.current = 0;
        pullY.set(0);
        pullX.set(50);
    };

    return (
        <div
            ref={containerRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className={`relative w-full py-2 select-none ${interactive ? 'cursor-pointer' : ''} ${className}`}
            aria-hidden={!label}
        >
            <svg
                viewBox="0 0 1000 44"
                preserveAspectRatio="none"
                className="block w-full h-[36px] overflow-visible"
            >
                <defs>
                    <linearGradient
                        id={gradientId}
                        gradientUnits="userSpaceOnUse"
                        x1="0"
                        y1="22"
                        x2="1000"
                        y2="22"
                    >
                        <stop offset="0%" stopColor="#841c16" />
                        <stop offset="22%" stopColor="#ad2c21" />
                        <stop offset="50%" stopColor="#942018" />
                        <stop offset="78%" stopColor="#b33024" />
                        <stop offset="100%" stopColor="#7a1a14" />
                    </linearGradient>
                </defs>
                <motion.path
                    d={shadowD}
                    fill="none"
                    stroke="#6b4e33"
                    strokeOpacity="0.22"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                />
                <motion.path
                    d={pathD}
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="4.2"
                    strokeLinecap="round"
                />
                <motion.path
                    d={pathD}
                    fill="none"
                    stroke="#e77768"
                    strokeOpacity="0.48"
                    strokeWidth="1.1"
                    strokeDasharray="4 6"
                    strokeLinecap="round"
                />
            </svg>

            {label && (
                <span className="pointer-events-none absolute right-0 -bottom-1 text-[10px] tracking-[0.14em] uppercase text-[#8b7b69]">
                    {label}
                </span>
            )}
        </div>
    );
}

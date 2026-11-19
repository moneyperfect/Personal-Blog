'use client';

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { type ReactNode, useRef } from 'react';

interface TiltExhibitCardProps {
    children: ReactNode;
    className?: string;
    maxTilt?: number;
    brassSheen?: boolean;
}

/**
 * Tactile 3D-tilting exhibition card with damped spring return and
 * a warm antique-brass spotlight sheen following the pointer.
 */
export function TiltExhibitCard({
    children,
    className = '',
    maxTilt = 4.2,
    brassSheen = true,
}: TiltExhibitCardProps) {
    const ref = useRef<HTMLDivElement | null>(null);
    const reduceMotion = useReducedMotion();

    const rawRotateX = useMotionValue(0);
    const rawRotateY = useMotionValue(0);
    const spotX = useMotionValue(50);
    const spotY = useMotionValue(50);
    const sheenOpacity = useMotionValue(0);

    const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 20, mass: 0.6 });
    const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 20, mass: 0.6 });
    const smoothOpacity = useSpring(sheenOpacity, { stiffness: 180, damping: 24 });

    const sheenBackground = useMotionTemplate`radial-gradient(360px circle at ${spotX}% ${spotY}%, rgba(206, 168, 108, 0.20), rgba(161, 46, 34, 0.05) 42%, transparent 72%)`;

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (reduceMotion || e.pointerType === 'touch' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;

        rawRotateY.set((px - 0.5) * maxTilt * 2);
        rawRotateX.set((0.5 - py) * maxTilt * 2);
        spotX.set(px * 100);
        spotY.set(py * 100);
        sheenOpacity.set(1);
    };

    const handlePointerLeave = () => {
        rawRotateX.set(0);
        rawRotateY.set(0);
        sheenOpacity.set(0);
    };

    return (
        <div style={{ perspective: 1100 }} className="w-full min-w-0">
            <motion.div
                ref={ref}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                style={
                    reduceMotion
                        ? undefined
                        : {
                              rotateX,
                              rotateY,
                              transformStyle: 'preserve-3d',
                          }
                }
                whileHover={reduceMotion ? undefined : { y: -3 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className={`exhibit-card relative overflow-hidden ${className}`}
            >
                {brassSheen && !reduceMotion && (
                    <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
                        style={{
                            background: sheenBackground,
                            opacity: smoothOpacity,
                        }}
                    />
                )}
                {children}
            </motion.div>
        </div>
    );
}

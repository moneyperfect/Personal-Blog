'use client';

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { type ReactNode, useRef } from 'react';

interface ParallaxLayerProps {
    children: ReactNode;
    offset?: number;
    rotateFrom?: number;
    rotateTo?: number;
    className?: string;
}

/**
 * Subtle scroll-linked parallax layer with spring damping.
 * Automatically disables transform motion when prefers-reduced-motion is active.
 */
export function ParallaxLayer({
    children,
    offset = 24,
    rotateFrom = 0,
    rotateTo = 0,
    className = '',
}: ParallaxLayerProps) {
    const ref = useRef<HTMLDivElement | null>(null);
    const reduceMotion = useReducedMotion();

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'end start'],
    });

    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 140,
        damping: 26,
        mass: 0.4,
    });

    const y = useTransform(smoothProgress, [0, 1], [offset, -offset]);
    const rotate = useTransform(smoothProgress, [0, 1], [rotateFrom, rotateTo]);

    return (
        <div ref={ref} className={`min-w-0 ${className}`}>
            <motion.div
                style={
                    reduceMotion
                        ? undefined
                        : {
                              y,
                              rotate: rotateFrom !== rotateTo ? rotate : undefined,
                              willChange: 'transform',
                          }
                }
            >
                {children}
            </motion.div>
        </div>
    );
}

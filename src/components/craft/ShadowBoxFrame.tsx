'use client';

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useRef } from 'react';

interface ShadowBoxFrameProps {
    children: React.ReactNode;
    className?: string;
    mediaClassName?: string;
    depth?: number;
}

export function ShadowBoxFrame({
    children,
    className = '',
    mediaClassName = '',
    depth = 14,
}: ShadowBoxFrameProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const reduced = useReducedMotion();

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start end', 'end start'],
    });

    const scrollYOffset = useTransform(scrollYProgress, [0, 1], [-depth, depth]);
    const smoothScrollY = useSpring(scrollYOffset, { stiffness: 180, damping: 28, mass: 0.5 });

    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);
    const smoothPtrX = useSpring(pointerX, { stiffness: 220, damping: 24 });
    const smoothPtrY = useSpring(pointerY, { stiffness: 220, damping: 24 });

    const combinedY = useTransform([smoothScrollY, smoothPtrY], ([sy, py]: number[]) => sy + py);

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (reduced) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        pointerX.set(-nx * (depth * 0.45));
        pointerY.set(-ny * (depth * 0.35));
    };

    const handlePointerLeave = () => {
        pointerX.set(0);
        pointerY.set(0);
    };

    return (
        <div
            ref={containerRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className={`shadow-box-aperture relative overflow-hidden ${className}`}
        >
            <motion.div
                style={
                    reduced
                        ? undefined
                        : {
                              x: smoothPtrX,
                              y: combinedY,
                              scale: 1.08,
                          }
                }
                className={`h-full w-full will-change-transform ${mediaClassName}`}
            >
                {children}
            </motion.div>
            <span aria-hidden="true" className="shadow-box-inner-bevel pointer-events-none" />
        </div>
    );
}

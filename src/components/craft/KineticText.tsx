'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';

type KineticTag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

interface KineticTextProps {
    children: React.ReactNode;
    as?: KineticTag;
    className?: string;
    delay?: number;
}

const EASE_CRAFT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function KineticText({
    children,
    as = 'span',
    className = '',
    delay = 0,
}: KineticTextProps) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, amount: 'some' });
    const reduced = useReducedMotion();

    const Tag = as;

    if (reduced) {
        return <Tag className={className}>{children}</Tag>;
    }

    return (
        <Tag className={className}>
            <span
                ref={ref}
                className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
            >
                <motion.span
                    className="inline-block will-change-transform"
                    initial={{ y: '104%', clipPath: 'inset(0 0 100% 0)' }}
                    animate={
                        inView
                            ? { y: '0%', clipPath: 'inset(0 0 0% 0)' }
                            : { y: '104%', clipPath: 'inset(0 0 100% 0)' }
                    }
                    transition={{
                        duration: 0.72,
                        delay,
                        ease: EASE_CRAFT,
                    }}
                >
                    {children}
                </motion.span>
            </span>
        </Tag>
    );
}

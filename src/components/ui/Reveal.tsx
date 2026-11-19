'use client';

import { motion, useInView, useReducedMotion, Variants } from 'framer-motion';
import { useRef } from 'react';

interface RevealProps {
    children: React.ReactNode;
    width?: 'fit-content' | '100%';
    delay?: number;
    className?: string;
    direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}

const PAPER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Reveal({ children, width = '100%', delay = 0, className = '', direction = 'up' }: RevealProps) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.12 });
    const reduceMotion = useReducedMotion();

    const getInitialProps = () => {
        if (reduceMotion) return { opacity: 1 };
        switch (direction) {
            case 'up': return { opacity: 0, y: 20 };
            case 'down': return { opacity: 0, y: -20 };
            case 'left': return { opacity: 0, x: 20 };
            case 'right': return { opacity: 0, x: -20 };
            case 'none': return { opacity: 0 };
            default: return { opacity: 0, y: 20 };
        }
    };

    const getAnimateProps = () => {
        switch (direction) {
            case 'up':
            case 'down':
                return { opacity: 1, y: 0 };
            case 'left':
            case 'right':
                return { opacity: 1, x: 0 };
            case 'none':
                return { opacity: 1 };
            default:
                return { opacity: 1, y: 0 };
        }
    };

    return (
        <div ref={ref} style={{ width }} className={className}>
            <motion.div
                initial={getInitialProps()}
                animate={isInView || reduceMotion ? getAnimateProps() : getInitialProps()}
                transition={{ duration: 0.52, delay, ease: PAPER_EASE }}
            >
                {children}
            </motion.div>
        </div>
    );
}

interface StaggerGroupProps {
    children: React.ReactNode;
    className?: string;
    delayOrder?: number;
}

export function StaggerGroup({ children, className = '', delayOrder = 0 }: StaggerGroupProps) {
    const reduceMotion = useReducedMotion();
    const container = {
        hidden: { opacity: reduceMotion ? 1 : 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: reduceMotion ? 0 : 0.075,
                delayChildren: reduceMotion ? 0 : delayOrder * 0.08,
            },
        },
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.08 }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export const staggerItem: Variants = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.48, ease: PAPER_EASE } },
};

interface StaggerItemProps {
    children: React.ReactNode;
    className?: string;
}

export function StaggerItem({ children, className = '' }: StaggerItemProps) {
    return (
        <motion.div variants={staggerItem} className={className}>
            {children}
        </motion.div>
    );
}

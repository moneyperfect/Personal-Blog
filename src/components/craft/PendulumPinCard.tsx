'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface PendulumPinCardProps {
    children: React.ReactNode;
    className?: string;
    restRotate?: number;
    pivotOrigin?: string;
}

const INTERACTIVE_SELECTOR = 'button, a, input, textarea, select, label, [data-no-drag]';

export function PendulumPinCard({
    children,
    className = '',
    restRotate = -2,
    pivotOrigin = '88% 8%',
}: PendulumPinCardProps) {
    const reduced = useReducedMotion();
    const cardRef = useRef<HTMLDivElement>(null);
    const draggingRef = useRef(false);
    const startXRef = useRef(0);
    const angleRef = useRef(restRotate);
    const velRef = useRef(0);
    const liftRef = useRef(0);
    const rafRef = useRef(0);

    useEffect(() => {
        angleRef.current = restRotate;
        if (cardRef.current) {
            cardRef.current.style.transform = `rotate(${restRotate.toFixed(3)}deg)`;
        }
        return () => {
            window.cancelAnimationFrame(rafRef.current);
        };
    }, [restRotate]);

    const applyTransform = (angle: number, lift = 0) => {
        if (!cardRef.current) return;
        cardRef.current.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0) rotate(${angle.toFixed(3)}deg)`;
    };

    const startSpring = () => {
        if (reduced) {
            angleRef.current = restRotate;
            applyTransform(restRotate, 0);
            return;
        }
        window.cancelAnimationFrame(rafRef.current);
        let lastTime = performance.now();

        const step = (now: number) => {
            const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) * 0.001));
            lastTime = now;

            const displacement = angleRef.current - restRotate;
            const stiffness = 148;
            const damping = 5.4;
            const accel = -stiffness * displacement - damping * velRef.current;
            velRef.current += accel * dt;
            angleRef.current += velRef.current * dt;
            liftRef.current *= 0.85;

            applyTransform(angleRef.current, liftRef.current);

            if (Math.abs(displacement) > 0.03 || Math.abs(velRef.current) > 0.05) {
                rafRef.current = window.requestAnimationFrame(step);
            } else {
                angleRef.current = restRotate;
                velRef.current = 0;
                liftRef.current = 0;
                applyTransform(restRotate, 0);
            }
        };

        rafRef.current = window.requestAnimationFrame(step);
    };

    const handlePointerEnter = () => {
        if (reduced || draggingRef.current) return;
        velRef.current += 16;
        startSpring();
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (reduced) return;
        const target = e.target as HTMLElement | null;
        if (target?.closest(INTERACTIVE_SELECTOR)) return;

        draggingRef.current = true;
        startXRef.current = e.clientX;
        window.cancelAnimationFrame(rafRef.current);
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!draggingRef.current || reduced) return;
        const dx = e.clientX - startXRef.current;
        const deltaDeg = Math.max(-13, Math.min(13, -dx * 0.085));
        const nextAngle = restRotate + deltaDeg;
        velRef.current = (nextAngle - angleRef.current) * 32;
        angleRef.current = nextAngle;
        liftRef.current = -1.5;
        applyTransform(nextAngle, -1.5);
    };

    const handlePointerRelease = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!draggingRef.current) return;
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
        startSpring();
    };

    return (
        <div
            ref={cardRef}
            onPointerEnter={handlePointerEnter}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerRelease}
            onPointerCancel={handlePointerRelease}
            style={{
                transformOrigin: pivotOrigin,
                transform: `rotate(${restRotate}deg)`,
                touchAction: 'pan-y',
            }}
            className={`will-change-transform select-none sm:select-auto ${
                reduced ? '' : 'cursor-grab active:cursor-grabbing'
            } ${className}`}
        >
            {children}
        </div>
    );
}

'use client';

import { motion, useReducedMotion } from 'framer-motion';

export default function Template({ children }: { children: React.ReactNode }) {
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
                duration: 0.36,
                ease: [0.22, 1, 0.36, 1],
            }}
            className="flex-1 flex flex-col"
        >
            {children}
        </motion.div>
    );
}

'use client';

import { useEffect } from 'react';

export function PwaRegister() {
    useEffect(() => {
        if (!('serviceWorker' in navigator)) return;
        const register = () => {
            navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {
                // Installation is best effort; browsing remains fully available.
            });
        };
        if (document.readyState === 'complete') register();
        else window.addEventListener('load', register, { once: true });
        return () => window.removeEventListener('load', register);
    }, []);
    return null;
}

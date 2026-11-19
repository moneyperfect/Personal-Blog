import { useId } from 'react';

interface PaperImprintProps {
    className?: string;
}

/**
 * Exact blind-embossed monogram relief watermark from the red-thread homepage.
 */
export function PaperImprint({ className = '' }: PaperImprintProps) {
    const uid = useId().replace(/:/g, '');
    const edgeId = `imprint-edge-${uid}`;
    const dotId = `imprint-dot-${uid}`;
    const reliefId = `imprint-relief-${uid}`;

    return (
        <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
            <svg viewBox="0 0 300 250" fill="none" xmlns="http://www.w3.org/2000/svg" className="block w-full h-full overflow-visible">
                <defs>
                    <linearGradient id={edgeId} x1="42" y1="30" x2="231" y2="218" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#dbcdb4" />
                        <stop offset=".3" stopColor="#f8f2e5" />
                        <stop offset=".54" stopColor="#d9c9aa" />
                        <stop offset=".72" stopColor="#fffdf6" />
                        <stop offset="1" stopColor="#e5d8bf" />
                    </linearGradient>
                    <radialGradient
                        id={dotId}
                        cx="0"
                        cy="0"
                        r="1"
                        gradientTransform="translate(254 54) rotate(53) scale(21)"
                    >
                        <stop stopColor="#fffdf6" />
                        <stop offset=".55" stopColor="#f6f0e3" />
                        <stop offset="1" stopColor="#d9cbae" />
                    </radialGradient>
                    <filter id={reliefId} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
                        <feDropShadow dx="-1.3" dy="-1.6" stdDeviation="1.25" floodColor="#ad9671" floodOpacity=".32" />
                        <feDropShadow dx="1.4" dy="2.4" stdDeviation="1" floodColor="#fffdf7" floodOpacity=".95" />
                    </filter>
                </defs>
                <g filter={`url(#${reliefId})`}>
                    <path
                        fill={`url(#${edgeId})`}
                        d="M188 55C175 23 138 13 104 21 57 31 24 70 20 113 15 155 34 184 65 190 102 198 136 173 166 132 148 169 116 201 79 199 42 198 17 174 15 139 10 94 34 53 72 30 113 5 166 10 188 55Z"
                    />
                    <path
                        fill={`url(#${edgeId})`}
                        d="M109 151C139 108 171 84 202 83 237 83 263 109 277 146 291 181 290 212 277 240 285 208 280 174 264 143 247 110 224 92 199 91 171 89 141 114 109 151Z"
                    />
                    <circle cx="258" cy="59" r="14.5" fill={`url(#${dotId})`} />
                </g>
            </svg>
        </div>
    );
}

import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Gracefully redirect legacy Japanese URLs to Chinese equivalents.
    if (pathname === '/ja' || pathname.startsWith('/ja/')) {
        const destination = request.nextUrl.clone();
        destination.pathname = pathname.replace(/^\/ja(?=\/|$)/, '/zh');
        return NextResponse.redirect(destination, 308);
    }

    // Only the locale landing page uses the self-contained WebGL experience.
    if (/^\/zh\/?$/.test(pathname)) {
        const destination = request.nextUrl.clone();
        destination.pathname = '/experience/zh.html';
        return NextResponse.rewrite(destination);
    }

    // Skip i18n processing for /admin and /api paths
    if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
        return NextResponse.next();
    }

    return intlMiddleware(request);
}

export const config = {
    matcher: [
        // Match all paths except Next.js internals and static files
        '/((?!_next|icons|images|.*\\..*).*)'
    ]
};

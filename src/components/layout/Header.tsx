'use client';

import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { LampDesk, Sun, Volume2, VolumeX } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useReadingTheme, useStudyStudio } from '@/components/craft';

const navItems = [
    { key: 'blog', href: '/blog' },
    { key: 'projects', href: '/projects' },
    { key: 'about', href: '/about' },
];

export function Header() {
    const t = useTranslations('nav');
    const locale = useLocale();
    const pathname = usePathname();
    const reduceMotion = useReducedMotion();
    const { theme, toggleTheme } = useReadingTheme();
    const { soundEnabled, toggleSound } = useStudyStudio();

    return (
        <header className="editorial-header">
            <a className="skip-content" href="#main-content">
                跳至正文
            </a>
            <div className="page-container page-width editorial-header-inner">
                <div className="flex items-center gap-5 sm:gap-[clamp(24px,3.65vw,56px)] min-w-0">
                    <a
                        href={`/${locale}`}
                        className="editorial-wordmark"
                        aria-label="nasbuild.dev 首页"
                    >
                        nasbuild.dev
                    </a>

                    <LayoutGroup id="header-nav-relay">
                        <nav className="editorial-nav" aria-label="主导航">
                            {navItems.map((item) => {
                                const active =
                                    pathname.startsWith(`/${locale}${item.href}`) ||
                                    (item.key === 'blog' &&
                                        pathname.startsWith(`/${locale}/topics`));
                                return (
                                    <Link
                                        key={item.key}
                                        href={`/${locale}${item.href}`}
                                        aria-current={active ? 'page' : undefined}
                                        className="relative"
                                    >
                                        {active && (
                                            <motion.span
                                                layoutId={
                                                    reduceMotion
                                                        ? undefined
                                                        : 'header-red-thread-dot'
                                                }
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 380,
                                                    damping: 30,
                                                }}
                                                aria-hidden="true"
                                                className="h-1.5 w-1.5 rounded-full bg-[var(--crimson)]"
                                            />
                                        )}
                                        <span>{t(item.key)}</span>
                                        {active && (
                                            <motion.span
                                                layoutId={
                                                    reduceMotion
                                                        ? undefined
                                                        : 'header-red-thread-line'
                                                }
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 340,
                                                    damping: 28,
                                                }}
                                                aria-hidden="true"
                                                className="pointer-events-none absolute bottom-1 left-0 right-0 h-[1.8px] rounded-full bg-[var(--crimson)]"
                                            />
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>
                    </LayoutGroup>
                </div>

                {/* Quiet antique-brass study controls: subtle tactile sound + night lamp */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                        type="button"
                        onClick={toggleSound}
                        aria-pressed={soundEnabled}
                        title={soundEnabled ? '关闭书房拟物音效' : '开启书房极轻拟物音效'}
                        aria-label={soundEnabled ? '静音书房拟物音效' : '开启书房拟物音效'}
                        className={`header-lamp-btn ${soundEnabled ? 'is-instrument-active' : ''}`}
                    >
                        {soundEnabled ? (
                            <Volume2 className="h-4 w-4" />
                        ) : (
                            <VolumeX className="h-4 w-4 opacity-70" />
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => toggleTheme('button')}
                        title={
                            theme === 'night'
                                ? '切回日光棉纸（下拉 3D 挂件也可切换）'
                                : '点亮夜灯书房（下拉 3D 挂件也可切换）'
                        }
                        aria-label={theme === 'night' ? '切回日光棉纸' : '切换夜灯书房模式'}
                        className="header-lamp-btn"
                    >
                        {theme === 'night' ? (
                            <Sun className="h-4 w-4" />
                        ) : (
                            <LampDesk className="h-4 w-4" />
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
}

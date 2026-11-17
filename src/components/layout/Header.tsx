'use client';

import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LanguageSwitcher } from './LanguageSwitcher';

const navItems = [{ key: 'blog', href: '/blog' }, { key: 'projects', href: '/projects' }, { key: 'about', href: '/about' }];

export function Header() {
    const t = useTranslations('nav');
    const locale = useLocale();
    const pathname = usePathname();
    return (
        <header className="editorial-header">
            <a className="skip-content" href="#main-content">{locale === 'zh' ? '跳至正文' : '本文へ'}</a>
            <div className="page-container page-width editorial-header-inner">
                <a href={`/${locale}`} className="editorial-wordmark" aria-label={locale === 'zh' ? 'nasbuild.dev 首页' : 'nasbuild.dev ホーム'}>nasbuild.dev</a>
                <nav className="editorial-nav" aria-label={locale === 'zh' ? '主导航' : 'メインナビゲーション'}>
                    {navItems.map(item => {
                        const active = pathname.startsWith(`/${locale}${item.href}`);
                        return <Link key={item.key} href={`/${locale}${item.href}`} aria-current={active ? 'page' : undefined}>{t(item.key)}</Link>;
                    })}
                </nav>
                <LanguageSwitcher />
            </div>
        </header>
    );
}

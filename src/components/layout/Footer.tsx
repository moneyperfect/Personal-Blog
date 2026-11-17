import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';

export async function Footer() {
    const [t, locale] = await Promise.all([getTranslations('footer'), getLocale()]);
    const currentYear = new Date().getFullYear();

    return (
        <footer className="editorial-footer">
            <div className="max-w-page mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex flex-col items-center md:items-start gap-2">
                        <a
                            href={`/${locale}`}
                            className="flex items-center gap-2 font-semibold text-lg text-surface-900"
                        >
                            <span className="editorial-wordmark">nasbuild.dev</span>
                        </a>
                        <p className="text-sm text-surface-600">
                            © {currentYear} Nas
                        </p>
                    </div>

                    <nav className="flex flex-wrap justify-center gap-6">
                        <Link
                            href={`/${locale}/about`}
                            className="text-sm text-surface-600 hover:text-accent transition-colors"
                        >
                            {t('about')}
                        </Link>
                        <Link
                            href={`/${locale}/privacy`}
                            className="text-sm text-surface-600 hover:text-accent transition-colors"
                        >
                            {t('privacy')}
                        </Link>
                        <Link
                            href={`/${locale}/terms`}
                            className="text-sm text-surface-600 hover:text-accent transition-colors"
                        >
                            {t('terms')}
                        </Link>
                    </nav>

                    <div className="flex flex-col items-center md:items-end gap-1">
                        <p className="text-sm font-medium text-surface-700">{t('contact')}</p>
                        <p className="text-sm text-surface-600">{t('wechat')}: Different709world</p>
                    </div>
                </div>
            </div>
        </footer>
    );
}

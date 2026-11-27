import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { CottonContactNote, DeskDrawer, WaxSealLetterButton } from '@/components/craft';

export async function Footer() {
    const [t, locale] = await Promise.all([getTranslations('footer'), getLocale()]);
    const currentYear = new Date().getFullYear();

    return (
        <footer className="editorial-footer">
            <div className="page-container page-width">
                <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_auto] items-center gap-12 lg:gap-10">
                    <div className="flex flex-col items-start gap-5">
                        <div>
                            <a
                                href={`/${locale}`}
                                className="editorial-wordmark text-[26px]"
                            >
                                nasbuild.dev
                            </a>
                            <p className="mt-2.5 max-w-md text-sm leading-7 text-[#776653]">
                                慢一点看，随手留些记录。
                            </p>
                        </div>

                        <nav className="flex flex-wrap items-center gap-x-7 gap-y-2 text-sm text-[#5d4f40]" aria-label="页脚导航">
                            <Link
                                href={`/${locale}/blog`}
                                className="hover:text-[#962e23] transition-colors"
                            >
                                文章
                            </Link>
                            <Link
                                href={`/${locale}/projects`}
                                className="hover:text-[#962e23] transition-colors"
                            >
                                项目
                            </Link>
                            <Link
                                href={`/${locale}/topics`}
                                className="hover:text-[#962e23] transition-colors"
                            >
                                主题
                            </Link>
                            <Link
                                href={`/${locale}/about`}
                                className="hover:text-[#962e23] transition-colors"
                            >
                                {t('about')}
                            </Link>
                            <Link
                                href={`/${locale}/privacy`}
                                className="hover:text-[#962e23] transition-colors"
                            >
                                {t('privacy')}
                            </Link>
                            <Link
                                href={`/${locale}/terms`}
                                className="hover:text-[#962e23] transition-colors"
                            >
                                {t('terms')}
                            </Link>
                        </nav>

                        <div className="flex flex-wrap items-center gap-4">
                            <WaxSealLetterButton />
                            <p className="text-xs tracking-[0.06em] text-[#8b7b69]">
                                © {currentYear} Nas · Crafted on warm cotton paper
                            </p>
                        </div>
                    </div>

                    <div className="pt-6 lg:pt-2 flex justify-start lg:justify-end">
                        <CottonContactNote />
                    </div>
                </div>

                {/* Pull-out Walnut & Baize Study Desk Drawer */}
                <DeskDrawer />
            </div>
        </footer>
    );
}

import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
    PageCornerCraft,
    ReadingThemeProvider,
    SmoothScrollProvider,
    StudyStudioProvider,
    WaxSealLetterModal,
} from '@/components/craft';
import { routing, Locale } from '@/i18n/routing';
import { Header, Footer } from '@/components/layout';

type Props = {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
    const { locale } = await params;

    if (!routing.locales.includes(locale as Locale)) {
        notFound();
    }

    setRequestLocale(locale);
    const messages = await getMessages();

    return (
        <div className="public-site" lang={locale}>
            <div className="min-h-screen flex flex-col">
                <NextIntlClientProvider messages={messages}>
                    <ReadingThemeProvider>
                        <StudyStudioProvider>
                            <SmoothScrollProvider>
                                <Header />
                                <main id="main-content" tabIndex={-1} className="relative z-[2] flex-1">
                                    {children}
                                </main>
                                <Footer />
                                <WaxSealLetterModal />
                                <PageCornerCraft />
                            </SmoothScrollProvider>
                        </StudyStudioProvider>
                    </ReadingThemeProvider>
                </NextIntlClientProvider>
            </div>
        </div>
    );
}

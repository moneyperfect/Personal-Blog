import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import {
    CharmPendant3D,
    PaperImprint,
    ParallaxLayer,
    PluckableRedThread,
    TiltExhibitCard,
} from '@/components/craft';
import { Locale } from '@/i18n/routing';
import { getAllPosts } from '@/lib/blog';
import { localeAlternates } from '@/lib/seo';

type Props = {
    params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
    const { locale } = await params;

    return {
        title: '主题',
        description: '按主题翻看之前写过的东西。',
        alternates: localeAlternates('/topics', locale as Locale),
    };
}

export default async function TopicsPage({ params }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);

    const t = await getTranslations({ locale, namespace: 'topics' });
    const posts = await getAllPosts(locale as Locale);
    const tags = [...new Set(posts.flatMap((post) => post.frontmatter.tags))].sort();
    const categories = [
        ...new Set(
            posts
                .map((post) => post.frontmatter.category)
                .filter((category): category is string => !!category),
        ),
    ].sort();

    const topics: { name: string; type: 'tag' | 'category'; count: number }[] = [];

    for (const cat of categories) {
        const count = posts.filter((p) => p.frontmatter.category === cat).length;
        topics.push({ name: cat, type: 'category', count });
    }

    for (const tag of tags) {
        if (categories.includes(tag)) continue;
        const count = posts.filter((p) => p.frontmatter.tags.includes(tag)).length;
        topics.push({ name: tag, type: 'tag', count });
    }

    topics.sort((a, b) => b.count - a.count);

    return (
        <div className="page-shell relative overflow-x-clip">
            <div className="page-container page-width relative">
                <CharmPendant3D
                    charmId="03_strategy_book"
                    anchorRatio={0.86}
                    ribbonDrop={1.38}
                    scaleMultiplier={0.85}
                />

                <header className="page-header relative z-10">
                    <ParallaxLayer
                        offset={20}
                        className="hidden sm:block absolute -top-2 -left-6 w-[190px] aspect-[6/5] opacity-50 -z-10 pointer-events-none"
                    >
                        <PaperImprint className="w-full h-full" />
                    </ParallaxLayer>

                    <div className="max-w-xl pr-24 sm:pr-44">
                        <p className="editorial-section-num text-sm mb-3 flex items-center gap-3">
                            <span>INDEX</span>
                            <span className="inline-block h-[1px] w-7 bg-[#b89a68]/70" />
                            <span className="font-serif tracking-[0.08em] text-[#776653]">
                                主题归档
                            </span>
                        </p>
                        <h1 className="page-title">{t('title')}</h1>
                        <p className="page-description">{t('description')}</p>
                    </div>

                    <div className="mt-10">
                        <PluckableRedThread />
                    </div>
                </header>

                <section className="section pb-12 sm:pb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {topics.map((topic, index) => (
                            <TiltExhibitCard key={`${topic.type}-${topic.name}`} maxTilt={3.8}>
                                <Link
                                    href={`/${locale}/topics/${encodeURIComponent(topic.name)}`}
                                    className="group flex flex-col justify-between p-6 min-h-[132px]"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="editorial-section-num text-xs">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                        <ArrowUpRight className="h-4 w-4 text-[#8b7b69] group-hover:text-[#a12e22] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </div>

                                    <div className="mt-5 flex items-end justify-between gap-3">
                                        <span
                                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                                topic.type === 'category'
                                                    ? 'bg-[#a12e22] text-[#fff9ed]'
                                                    : 'border border-[#b89a68]/50 bg-[#faf5e9] text-[#20170f] group-hover:border-[#a12e22] group-hover:text-[#962e23]'
                                            }`}
                                        >
                                            {topic.type === 'category'
                                                ? topic.name
                                                : `#${topic.name}`}
                                        </span>
                                        <span className="text-xs text-[#776653] tabular-nums">
                                            {topic.count} 篇
                                        </span>
                                    </div>
                                </Link>
                            </TiltExhibitCard>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

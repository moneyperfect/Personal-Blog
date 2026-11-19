import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { PaperImprint, PluckableRedThread, TiltExhibitCard } from '@/components/craft';
import { Locale } from '@/i18n/routing';
import { getAllPosts, getAllPostTags, getAllCategories } from '@/lib/blog';
import { localeAlternates } from '@/lib/seo';

type Props = {
    params: Promise<{ locale: string; topic: string }>;
};

export async function generateMetadata({ params }: Props) {
    const { locale, topic } = await params;
    const decodedTopic = decodeURIComponent(topic);

    return {
        title: decodedTopic,
        alternates: localeAlternates(
            `/topics/${encodeURIComponent(decodedTopic)}`,
            locale as Locale,
        ),
    };
}

export default async function TopicDetailPage({ params }: Props) {
    const { locale, topic } = await params;
    setRequestLocale(locale);

    const decodedTopic = decodeURIComponent(topic);
    const t = await getTranslations({ locale, namespace: 'topics' });
    const common = await getTranslations({ locale, namespace: 'common' });

    const posts = await getAllPosts(locale as Locale);
    const tags = await getAllPostTags(locale as Locale);
    const categories = await getAllCategories(locale as Locale);

    const isCategory = categories.includes(decodedTopic);
    const isTag = tags.includes(decodedTopic);

    if (!isCategory && !isTag) {
        notFound();
    }

    const topicPosts = posts
        .filter((post) =>
            isCategory
                ? post.frontmatter.category === decodedTopic
                : post.frontmatter.tags.includes(decodedTopic),
        )
        .sort(
            (a, b) =>
                new Date(b.frontmatter.date).getTime() -
                new Date(a.frontmatter.date).getTime(),
        );

    return (
        <div className="page-shell">
            <div className="page-container page-width">
                <nav className="pt-8">
                    <Link
                        href={`/${locale}/topics`}
                        className="group inline-flex items-center gap-2 text-sm text-[#6d5f4f] hover:text-[#962e23] transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
                        <span>
                            {common('backTo')}
                            {t('title')}
                        </span>
                    </Link>
                </nav>

                <header className="page-header">
                    <PaperImprint className="hidden sm:block absolute -top-2 right-0 w-[160px] aspect-[6/5] opacity-40 -z-10" />
                    <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium mb-4 ${
                            isCategory
                                ? 'bg-[#a12e22] text-[#fff9ed]'
                                : 'border border-[#b89a68]/55 bg-[#faf5e9] text-[#20170f]'
                        }`}
                    >
                        {isCategory ? decodedTopic : `#${decodedTopic}`}
                    </span>
                    <h1 className="page-title">
                        {isCategory ? decodedTopic : `#${decodedTopic}`}
                    </h1>
                    <p className="page-description">共收录 {topicPosts.length} 篇相关文章。</p>
                    <div className="mt-6">
                        <PluckableRedThread />
                    </div>
                </header>

                <section className="section pb-12 sm:pb-16">
                    <div className="space-y-4">
                        {topicPosts.map((post, idx) => (
                            <TiltExhibitCard key={post.slug} maxTilt={2.6}>
                                <Link
                                    href={`/${locale}/blog/${post.slug}`}
                                    className="group grid grid-cols-1 sm:grid-cols-[70px_1fr_auto] gap-3 sm:gap-6 items-start p-6 sm:p-7"
                                >
                                    <div className="flex sm:flex-col items-baseline justify-between gap-2">
                                        <span className="editorial-section-num text-2xl font-semibold text-[#b89a68] group-hover:text-[#a12e22] transition-colors">
                                            {String(idx + 1).padStart(2, '0')}
                                        </span>
                                        <span className="text-xs text-[#8b7b69] tabular-nums">
                                            {new Date(post.frontmatter.date).toLocaleDateString(
                                                'zh-CN',
                                                { timeZone: 'UTC' },
                                            )}
                                        </span>
                                    </div>
                                    <div>
                                        <h2 className="text-xl sm:text-2xl leading-snug font-bold text-[#20170f] group-hover:text-[#962e23] transition-colors mb-2">
                                            {post.frontmatter.title}
                                        </h2>
                                        <p className="text-sm sm:text-[15px] text-[#6d5f4f] leading-relaxed line-clamp-2">
                                            {post.frontmatter.description}
                                        </p>
                                    </div>
                                    <ArrowUpRight className="hidden sm:block h-4 w-4 text-[#8b7b69] group-hover:text-[#a12e22] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </Link>
                            </TiltExhibitCard>
                        ))}
                    </div>

                    {topicPosts.length === 0 && (
                        <div className="exhibit-card text-center py-16 text-[#6d5f4f] p-6">
                            <p className="font-medium">{common('notFound')}</p>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

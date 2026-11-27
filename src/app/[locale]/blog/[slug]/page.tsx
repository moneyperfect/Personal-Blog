import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight, Clock } from 'lucide-react';
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import {
    CrimsonSealStamp,
    PaperImprint,
    PluckableRedThread,
    RedThreadBookmark,
    TiltExhibitCard,
} from '@/components/craft';
import MarkdownRenderer from '@/components/notes/MarkdownRenderer';
import { getPostBySlug, getAllPostSlugs, getRelatedPosts } from '@/lib/blog';
import { Locale, routing } from '@/i18n/routing';
import {
    absoluteUrl,
    buildArticleJsonLd,
    buildBreadcrumbJsonLd,
    localeAlternates,
    seoImageUrl,
} from '@/lib/seo';

export const revalidate = 60;

export async function generateStaticParams() {
    const params: { locale: string; slug: string }[] = [];
    for (const locale of routing.locales) {
        const slugs = await getAllPostSlugs(locale);
        for (const slug of slugs) {
            params.push({ locale, slug });
        }
    }
    return params;
}

type Props = {
    params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params;
    const post = await getPostBySlug(slug, locale as Locale);

    if (!post) {
        return { title: '文章未找到' };
    }

    const title = post.frontmatter.title;
    const description = post.frontmatter.description;
    const path = `/blog/${slug}`;
    const image = seoImageUrl(post.frontmatter.coverImage);

    return {
        title,
        description,
        alternates: localeAlternates(path, locale as Locale),
        openGraph: {
            title,
            description,
            type: 'article',
            url: absoluteUrl(`/${locale}${path}`),
            images: [{ url: image }],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [image],
        },
    };
}

export default async function BlogDetailPage({ params }: Props) {
    const { locale, slug } = await params;
    setRequestLocale(locale);

    const post = await getPostBySlug(slug, locale as Locale);

    if (!post) {
        notFound();
    }

    const t = await getTranslations({ locale, namespace: 'blog' });
    const common = await getTranslations({ locale, namespace: 'common' });
    const relatedPosts = await getRelatedPosts(slug, locale as Locale, 3);
    const readingMinutes = Math.max(1, Math.ceil(post.content.replace(/\s+/g, '').length / 360));

    const pageUrl = absoluteUrl(`/${locale}/blog/${slug}`);
    const articleJsonLd = buildArticleJsonLd({
        title: post.frontmatter.title,
        description: post.frontmatter.description,
        url: pageUrl,
        datePublished: post.frontmatter.date,
        dateModified: post.frontmatter.date,
        locale: locale as Locale,
        image: post.frontmatter.coverImage,
    });

    const breadcrumbJsonLd = buildBreadcrumbJsonLd([
        { name: '首页', url: absoluteUrl(`/${locale}`) },
        { name: '文章', url: absoluteUrl(`/${locale}/blog`) },
        { name: post.frontmatter.title, url: pageUrl },
    ]);

    const nextPeelPost = relatedPosts[0];
    const nextPeelHref = nextPeelPost ? `/${locale}/blog/${nextPeelPost.slug}` : `/${locale}/blog`;
    const nextPeelTitle = nextPeelPost ? nextPeelPost.frontmatter.title : '全部文章目录 · Blog';
    const nextPeelLabel = nextPeelPost ? '翻至下一篇' : '翻回目录';

    return (
        <div
            className="page-shell article-reading relative"
            data-page-peel-href={nextPeelHref}
            data-page-peel-title={nextPeelTitle}
            data-page-peel-label={nextPeelLabel}
        >
            <RedThreadBookmark />

            <div className="page-container page-width-content">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
                />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
                />

                <nav className="pt-8" aria-label="返回列表">
                    <Link
                        href={`/${locale}/blog`}
                        className="group inline-flex items-center gap-2 text-sm text-[#6d5f4f] hover:text-[#962e23] transition-colors min-h-10"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
                        <span>
                            {common('backTo')}
                            {t('title')}
                        </span>
                    </Link>
                </nav>

                <header
                    className="page-header pb-4"
                    data-loupe-tag="COLOPHON"
                    data-loupe-title="关于这篇文字"
                    data-loupe-note={`全文约 ${readingMinutes} 分钟读完。看到喜欢的段落，别忘了点一下右上角折一页书角，或拖动右下角掀开翻至下一篇。`}
                >
                    <PaperImprint className="hidden sm:block absolute -top-2 right-0 w-[160px] aspect-[6/5] opacity-40 -z-10" />

                    <div className="flex flex-wrap items-center gap-2 mb-4">
                        {post.frontmatter.category && (
                            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-medium bg-[#a12e22] text-[#fff9ed]">
                                {post.frontmatter.category}
                            </span>
                        )}
                        {post.frontmatter.tags.map((tag) => (
                            <Link
                                key={tag}
                                href={`/${locale}/blog?tag=${encodeURIComponent(tag)}`}
                                className="chip chip-muted text-[11px]"
                            >
                                #{tag}
                            </Link>
                        ))}
                    </div>

                    <h1 className="page-title">{post.frontmatter.title}</h1>

                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs tracking-[0.06em] text-[#776653]">
                        <time dateTime={post.frontmatter.date} className="tabular-nums">
                            {new Date(post.frontmatter.date).toLocaleDateString('zh-CN', {
                                timeZone: 'UTC',
                            })}
                        </time>
                        <span className="h-1 w-1 rounded-full bg-[#b89a68]" />
                        <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#a12e22]/80" />
                            约 {readingMinutes} 分钟阅读
                        </span>
                    </div>

                    <div className="mt-6">
                        <PluckableRedThread />
                    </div>
                </header>

                <article className="pb-6 sm:pb-10">
                    <MarkdownRenderer content={post.content} />
                </article>

                <CrimsonSealStamp slug={slug} />

                {/* Related posts */}
                {relatedPosts.length > 0 && (
                    <section className="section pb-12 sm:pb-16">
                        <div className="mb-6">
                            <PluckableRedThread />
                        </div>
                        <div className="flex items-center gap-3 mb-6">
                            <span className="editorial-section-num text-sm">EXT</span>
                            <span className="h-[1px] w-6 bg-[#b89a68]/70" />
                            <h2 className="text-xl font-bold text-[#20170f]">{t('relatedPosts')}</h2>
                        </div>
                        <div className="space-y-4">
                            {relatedPosts.map((related, idx) => (
                                <TiltExhibitCard key={related.slug} maxTilt={2.5}>
                                    <Link
                                        href={`/${locale}/blog/${related.slug}`}
                                        className="group flex items-start justify-between gap-4 p-5 sm:p-6"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                                <span className="editorial-section-num text-xs">
                                                    {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                {related.frontmatter.category && (
                                                    <span className="text-[11px] text-[#962e23] font-medium">
                                                        {related.frontmatter.category}
                                                    </span>
                                                )}
                                                <span className="text-xs text-[#8b7b69] tabular-nums">
                                                    {new Date(
                                                        related.frontmatter.date,
                                                    ).toLocaleDateString('zh-CN', {
                                                        timeZone: 'UTC',
                                                    })}
                                                </span>
                                            </div>
                                            <h3 className="text-lg font-bold text-[#20170f] group-hover:text-[#962e23] transition-colors mb-1.5">
                                                {related.frontmatter.title}
                                            </h3>
                                            <p className="text-sm text-[#6d5f4f] line-clamp-2">
                                                {related.frontmatter.description}
                                            </p>
                                        </div>
                                        <ArrowUpRight className="h-4 w-4 shrink-0 mt-1 text-[#8b7b69] group-hover:text-[#a12e22] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </Link>
                                </TiltExhibitCard>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

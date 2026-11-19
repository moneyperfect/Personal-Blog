import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight, Code2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import {
    PaperImprint,
    PluckableRedThread,
    RedThreadBookmark,
} from '@/components/craft';
import MarkdownRenderer from '@/components/notes/MarkdownRenderer';
import { getProjectBySlug, getAllProjectSlugs } from '@/lib/projects';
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
    const slugs = getAllProjectSlugs();
    const params: { locale: string; slug: string }[] = [];
    for (const locale of routing.locales) {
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
    const project = getProjectBySlug(slug, locale as Locale);

    if (!project) {
        return { title: '项目未找到' };
    }

    const title = project.name;
    const description = project.description;
    const path = `/projects/${slug}`;
    const image = seoImageUrl(project.image);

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

export default async function ProjectDetailPage({ params }: Props) {
    const { locale, slug } = await params;
    setRequestLocale(locale);

    const project = getProjectBySlug(slug, locale as Locale);

    if (!project) {
        notFound();
    }

    const t = await getTranslations({ locale, namespace: 'projects' });
    const common = await getTranslations({ locale, namespace: 'common' });

    const pageUrl = absoluteUrl(`/${locale}/projects/${slug}`);
    const articleJsonLd = buildArticleJsonLd({
        title: project.name,
        description: project.description,
        url: pageUrl,
        datePublished: new Date().toISOString(),
        dateModified: new Date().toISOString(),
        locale: locale as Locale,
        image: project.image,
    });

    const breadcrumbJsonLd = buildBreadcrumbJsonLd([
        { name: '首页', url: absoluteUrl(`/${locale}`) },
        { name: '项目', url: absoluteUrl(`/${locale}/projects`) },
        { name: project.name, url: pageUrl },
    ]);

    return (
        <div className="page-shell article-reading relative">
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
                        href={`/${locale}/projects`}
                        className="group inline-flex items-center gap-2 text-sm text-[#6d5f4f] hover:text-[#962e23] transition-colors min-h-10"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
                        <span>
                            {common('backTo')}
                            {t('title')}
                        </span>
                    </Link>
                </nav>

                {project.image && (
                    <div className="mt-6 p-3 rounded-[10px] border border-[#b89a68]/40 bg-[#faf5e9] shadow-[0_18px_36px_-26px_rgba(72,46,20,0.34)]">
                        <div className="overflow-hidden rounded-[6px] border border-[#b89a68]/25">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={project.image}
                                alt={project.name}
                                decoding="async"
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    </div>
                )}

                <header className="page-header pb-4">
                    <PaperImprint className="hidden sm:block absolute top-2 right-0 w-[150px] aspect-[6/5] opacity-40 -z-10" />
                    <p className="editorial-section-num text-xs mb-3">PROJECT ARCHIVE</p>
                    <h1 className="page-title">{project.name}</h1>
                    <p className="page-description">{project.description}</p>

                    <div className="flex flex-wrap gap-2 mt-5">
                        {project.techStack.map((tech) => (
                            <span
                                key={tech}
                                className="inline-flex items-center px-3 py-1 rounded-full text-xs border border-[#b89a68]/45 bg-[#faf5e9]/80 text-[#5d4f40]"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-3 mt-6">
                        {project.link && (
                            <a
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-primary text-sm"
                            >
                                <span>{t('visit')}</span>
                                <ArrowUpRight className="h-4 w-4" />
                            </a>
                        )}
                        {project.github && (
                            <a
                                href={project.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-tonal text-sm"
                            >
                                <Code2 className="h-4 w-4" />
                                <span>{t('source')}</span>
                            </a>
                        )}
                    </div>

                    <div className="mt-7">
                        <PluckableRedThread />
                    </div>
                </header>

                <article className="pb-12 sm:pb-20">
                    <MarkdownRenderer content={project.content} />
                </article>
            </div>
        </div>
    );
}

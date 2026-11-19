'use client';

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Hash } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
    CharmPendant3D,
    PaperImprint,
    ParallaxLayer,
    PluckableRedThread,
} from '@/components/craft';
import { BlogItem } from '@/lib/blog';

interface BlogClientProps {
    posts: Pick<BlogItem, 'slug' | 'frontmatter'>[];
    allTags: string[];
    allCategories: string[];
    initialTag?: string;
    initialCategory?: string;
}

export function BlogClient({
    posts,
    allTags,
    allCategories,
    initialTag,
    initialCategory,
}: BlogClientProps) {
    const locale = useLocale();
    const t = useTranslations('blog');
    const common = useTranslations('common');
    const reduceMotion = useReducedMotion();

    const [selectedTags, setSelectedTags] = useState<string[]>(
        initialTag ? [initialTag] : [],
    );
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
        initialCategory,
    );

    const filteredPosts = useMemo(() => {
        let result = posts;
        if (selectedCategory) {
            result = result.filter(
                (post) => post.frontmatter.category === selectedCategory,
            );
        }
        if (selectedTags.length > 0) {
            result = result.filter((post) =>
                selectedTags.some((tag) => post.frontmatter.tags.includes(tag)),
            );
        }
        return result;
    }, [posts, selectedCategory, selectedTags]);

    const toggleTag = (tag: string) => {
        setSelectedTags((prev) =>
            prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
        );
    };

    const hasFilters = Boolean(selectedCategory) || selectedTags.length > 0;

    return (
        <div className="page-shell blog-archive relative overflow-x-clip">
            <div className="page-container page-width relative">
                {/* Full-width unclipped bookmark ribbon charm emerging from Header hairline */}
                <CharmPendant3D
                    charmId="03_strategy_book"
                    anchorRatio={0.86}
                    ribbonDrop={1.45}
                    scaleMultiplier={0.94}
                />

                <header className="page-header relative z-10">
                    <ParallaxLayer
                        offset={22}
                        className="hidden sm:block absolute -top-2 -left-6 w-[210px] aspect-[6/5] opacity-55 -z-10 pointer-events-none"
                    >
                        <PaperImprint className="w-full h-full" />
                    </ParallaxLayer>

                    <div className="max-w-xl pr-24 sm:pr-44">
                        <p className="editorial-section-num text-sm mb-3 flex items-center gap-3">
                            <span>01</span>
                            <span className="inline-block h-[1px] w-7 bg-[#b89a68]/70" />
                            <span className="font-serif tracking-[0.08em] text-[#776653]">
                                笔记与文章
                            </span>
                        </p>
                        <h1 className="page-title">{t('title')}</h1>
                        <p className="page-description">{t('description')}</p>
                        <div className="mt-5 flex items-center gap-6">
                            <Link
                                href={`/${locale}/topics`}
                                className="text-link-craft text-sm"
                            >
                                <Hash className="h-3.5 w-3.5 text-[#a12e22]" />
                                <span>按主题翻看</span>
                                <ArrowUpRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>

                    <div className="mt-8 sm:mt-10">
                        <PluckableRedThread />
                    </div>
                </header>

                <section className="section pb-12">
                    <LayoutGroup>
                        {allCategories.length > 0 && (
                            <div
                                className="flex flex-wrap items-center gap-2 mb-4"
                                role="group"
                                aria-label="文章分类"
                            >
                                {[undefined, ...allCategories].map((cat) => {
                                    const active = selectedCategory === cat;
                                    const label = cat ?? t('filterAll');
                                    return (
                                        <button
                                            key={label}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() =>
                                                setSelectedCategory(active && cat ? undefined : cat)
                                            }
                                            className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                                active
                                                    ? 'text-[#fff9ed]'
                                                    : 'text-[#5d4f40] border border-[#b89a68]/45 bg-[#faf5e9]/65 hover:border-[#a12e22]/55 hover:text-[#962e23]'
                                            }`}
                                        >
                                            {active && (
                                                <motion.span
                                                    layoutId="blog-active-category"
                                                    transition={{
                                                        type: 'spring',
                                                        stiffness: 340,
                                                        damping: 28,
                                                    }}
                                                    className="absolute inset-0 rounded-full bg-[#a12e22] shadow-[0_3px_10px_-3px_rgba(161,46,34,0.45)] -z-10"
                                                />
                                            )}
                                            <span className="relative z-10">{label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {allTags.length > 0 && (
                            <div
                                className="flex flex-wrap items-center gap-2 mb-6"
                                role="group"
                                aria-label="标签筛选"
                            >
                                {allTags.map((tag) => {
                                    const active = selectedTags.includes(tag);
                                    return (
                                        <button
                                            key={tag}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => toggleTag(tag)}
                                            className={`chip text-[11px] cursor-pointer ${
                                                active ? 'chip-active' : 'chip-muted'
                                            }`}
                                        >
                                            #{tag}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Book Table of Contents Ledger Header */}
                        <div className="flex items-center justify-between gap-4 border-b border-[#b89a68]/45 pb-3.5 mb-2">
                            <p
                                className="text-xs tracking-[0.12em] uppercase text-[#776653]"
                                role="status"
                                aria-live="polite"
                            >
                                CONTENTS · 共{' '}
                                <span className="font-serif text-sm font-semibold text-[#20170f] tabular-nums">
                                    {filteredPosts.length}
                                </span>{' '}
                                篇
                            </p>
                            {hasFilters && (
                                <button
                                    type="button"
                                    className="text-xs text-[#962e23] hover:underline cursor-pointer min-h-8 px-2"
                                    onClick={() => {
                                        setSelectedCategory(undefined);
                                        setSelectedTags([]);
                                    }}
                                >
                                    清除筛选
                                </button>
                            )}
                        </div>

                        {/* Hardcover Book Table-of-Contents list */}
                        <div className="divide-y divide-[#b89a68]/30 border-b border-[#b89a68]/35">
                            <AnimatePresence mode="popLayout" initial={false}>
                                {filteredPosts.map((post, index) => {
                                    const num = String(index + 1).padStart(2, '0');
                                    return (
                                        <motion.div
                                            key={post.slug}
                                            layout={!reduceMotion}
                                            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                                            transition={{
                                                duration: 0.34,
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                        >
                                            <Link
                                                href={`/${locale}/blog/${post.slug}`}
                                                className="group relative block py-6 sm:py-8 transition-colors"
                                            >
                                                {/* Vertical crimson silk thread gliding in on hover */}
                                                <span
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute left-0 top-5 bottom-5 w-[2.5px] rounded-full bg-[var(--crimson)] origin-top scale-y-0 transition-transform duration-300 ease-out group-hover:scale-y-100"
                                                />

                                                <div className="grid grid-cols-1 sm:grid-cols-[88px_1fr_auto] gap-3 sm:gap-7 items-baseline transition-transform duration-300 ease-out group-hover:translate-x-3">
                                                    {/* Page Index + Date */}
                                                    <div className="flex sm:flex-col items-baseline justify-between gap-2">
                                                        <span className="editorial-section-num text-2xl sm:text-[28px] font-semibold text-[#b89a68] group-hover:text-[var(--crimson)] transition-colors">
                                                            {num}
                                                        </span>
                                                        <span className="text-xs text-[#8b7b69] tabular-nums">
                                                            {new Date(
                                                                post.frontmatter.date,
                                                            ).toLocaleDateString('zh-CN', {
                                                                timeZone: 'UTC',
                                                            })}
                                                        </span>
                                                    </div>

                                                    {/* Title + Excerpt + Subtle Meta */}
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                                            {post.frontmatter.category && (
                                                                <span className="text-[11px] font-medium tracking-[0.06em] text-[var(--crimson)]">
                                                                    {post.frontmatter.category}
                                                                </span>
                                                            )}
                                                            {post.frontmatter.category &&
                                                                post.frontmatter.tags.length > 0 && (
                                                                    <span className="text-[#b89a68]/60 text-xs">
                                                                        ·
                                                                    </span>
                                                                )}
                                                            {post.frontmatter.tags
                                                                .slice(0, 3)
                                                                .map((tag) => (
                                                                    <span
                                                                        key={tag}
                                                                        className="text-[11px] text-[#8b7b69]"
                                                                    >
                                                                        #{tag}
                                                                    </span>
                                                                ))}
                                                        </div>

                                                        <h2 className="text-xl sm:text-[24px] leading-snug font-bold text-[#20170f] group-hover:text-[var(--crimson)] transition-colors mb-2">
                                                            {post.frontmatter.title}
                                                        </h2>

                                                        <p className="text-sm sm:text-[15px] text-[#6d5f4f] leading-relaxed line-clamp-2 max-w-3xl">
                                                            {post.frontmatter.description}
                                                        </p>
                                                    </div>

                                                    {/* Right subtle bookmark arrow */}
                                                    <span
                                                        aria-hidden="true"
                                                        className="hidden sm:inline-flex items-center gap-1.5 self-center text-xs tracking-[0.08em] text-[#8b7b69] transition-colors group-hover:text-[var(--crimson)]"
                                                    >
                                                        <span className="opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
                                                            阅读
                                                        </span>
                                                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                                    </span>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>

                        {filteredPosts.length === 0 && (
                            <div className="exhibit-card text-center py-16 px-6 text-[#6d5f4f] mt-6">
                                <p className="font-medium">{common('notFound')}</p>
                            </div>
                        )}
                    </LayoutGroup>
                </section>
            </div>
        </div>
    );
}

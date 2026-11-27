import { ArrowUpRight, Download, Terminal } from 'lucide-react';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import {
    CharmPendant3D,
    PaperImprint,
    ParallaxLayer,
    PluckableRedThread,
    ShadowBoxFrame,
    TiltExhibitCard,
} from '@/components/craft';
import { Reveal } from '@/components/ui';
import { getAllProjects } from '@/lib/projects';
import { Locale } from '@/i18n/routing';
import { localeAlternates } from '@/lib/seo';

export const revalidate = 60;

type Props = {
    params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Pick<Props, 'params'>) {
    const { locale } = await params;

    return {
        title: '项目',
        description: '想到什么，就试着把它做出来。',
        alternates: localeAlternates('/projects', locale as Locale),
    };
}

export default async function ProjectsPage({ params }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);

    const projects = getAllProjects(locale as Locale);
    const t = await getTranslations({ locale, namespace: 'projects' });

    const orderedProjects = [...projects].sort((a, b) => {
        const aHasImg = a.image ? 1 : 0;
        const bHasImg = b.image ? 1 : 0;
        return bHasImg - aHasImg;
    });

    return (
        <div className="page-shell relative overflow-x-clip">
            <div className="page-container page-width relative">
                {/* Full-width unclipped bookmark ribbon charm emerging directly from the Header bottom edge */}
                <CharmPendant3D
                    charmId="09_laptop"
                    anchorRatio={0.86}
                    ribbonDrop={1.5}
                    scaleMultiplier={0.96}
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
                            <span>02</span>
                            <span className="inline-block h-[1px] w-7 bg-[#b89a68]/70" />
                            <span className="font-serif tracking-[0.08em] text-[#776653]">
                                作品与实验
                            </span>
                        </p>
                        <h1 className="page-title">{t('title')}</h1>
                        <p className="page-description">{t('description')}</p>

                        <div className="mt-5 flex flex-wrap items-center gap-6">
                            <a
                                href="/assets/models/all_9_charms.glb"
                                download
                                className="text-link-craft text-sm"
                            >
                                <Download className="h-3.5 w-3.5 text-[#a12e22]" />
                                <span>下载首页那组挂件 (.glb)</span>
                                <ArrowUpRight className="h-4 w-4" />
                            </a>
                        </div>
                    </div>

                    <div className="mt-10">
                        <PluckableRedThread />
                    </div>
                </header>

                <section className="section pb-12 sm:pb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-7 sm:gap-9">
                        {orderedProjects.map((project, index) => {
                            const ProjectLink = project.detailPage ? 'a' : Link;
                            const exhibitNum = String(index + 1).padStart(2, '0');
                            const isFeatured = index === 0 && Boolean(project.image);

                            return (
                                <Reveal
                                    key={project.slug}
                                    delay={index * 0.08}
                                    className={isFeatured ? 'md:col-span-2' : ''}
                                >
                                    <ParallaxLayer offset={isFeatured ? 10 : index % 2 === 1 ? 14 : -10}>
                                        <TiltExhibitCard maxTilt={isFeatured ? 2.4 : 3.6} className="h-full">
                                            <ProjectLink
                                                href={
                                                    project.detailPage ||
                                                    `/${locale}/projects/${project.slug}`
                                                }
                                                data-loupe-tag="BUILD LOG"
                                                data-loupe-title={project.name}
                                                data-loupe-note={`技术栈：${project.techStack.slice(0, 4).join(' · ') || 'Web Craft'} — 点开看完整展品与搭建记录。`}
                                                className={`group flex flex-col h-full ${
                                                    isFeatured ? 'lg:grid lg:grid-cols-[1.25fr_1fr]' : ''
                                                }`}
                                            >
                                                <div className="p-3.5 pb-0 lg:p-4 lg:pb-4">
                                                    <ShadowBoxFrame
                                                        depth={14}
                                                        className={`rounded-[6px] border border-[#b89a68]/35 bg-[#efe7d7] ${
                                                            isFeatured
                                                                ? 'aspect-video lg:h-full lg:aspect-auto lg:min-h-[280px] lg:max-h-[340px]'
                                                                : 'aspect-video'
                                                        }`}
                                                    >
                                                        {project.image ? (
                                                            <>
                                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                                <img
                                                                    src={project.image}
                                                                    alt={project.name}
                                                                    loading={index === 0 ? 'eager' : 'lazy'}
                                                                    decoding="async"
                                                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                                                />
                                                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#20170f]/18 via-transparent to-transparent" />
                                                            </>
                                                        ) : (
                                                            <div className="h-full w-full flex flex-col items-center justify-center gap-3 p-6 bg-[radial-gradient(circle_at_30%_25%,#faf5e9,#ebe1ce)]">
                                                                <div className="h-12 w-12 rounded-full border border-[#b89a68]/60 bg-[#faf5e9] flex items-center justify-center text-[#962e23] shadow-sm">
                                                                    <Terminal className="h-5 w-5" />
                                                                </div>
                                                                <span className="editorial-section-num text-xs tracking-[0.22em] text-[#776653]">
                                                                    CODE SPECIMEN · {project.techStack[0] || 'LAB'}
                                                                </span>
                                                            </div>
                                                        )}

                                                        <span className="absolute top-3 left-3 z-[2] inline-flex items-center gap-1.5 rounded-full bg-[#faf5e9]/92 border border-[#b89a68]/45 px-2.5 py-1 text-[10px] font-serif tracking-[0.14em] text-[#20170f] backdrop-blur-sm">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-[#a12e22]" />
                                                            EXHIBIT {exhibitNum}
                                                        </span>
                                                    </ShadowBoxFrame>
                                                </div>

                                                <div className="p-6 sm:p-7 flex flex-col justify-between flex-1">
                                                    <div>
                                                        <div className="flex items-center justify-between gap-3 mb-3">
                                                            <span className="editorial-section-num text-xs">
                                                                NO. {exhibitNum}
                                                            </span>
                                                            <ArrowUpRight className="h-4 w-4 text-[#8b7b69] transition-all duration-300 group-hover:text-[#a12e22] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                                        </div>

                                                        <h2 className="text-2xl sm:text-[26px] font-bold text-[#20170f] group-hover:text-[#962e23] transition-colors mb-3">
                                                            {project.name}
                                                        </h2>

                                                        <p className="text-[15px] leading-7 text-[#6d5f4f] line-clamp-3 mb-6">
                                                            {project.description}
                                                        </p>
                                                    </div>

                                                    <div className="pt-4 border-t border-[#b89a68]/25 flex flex-wrap items-center justify-between gap-3">
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {project.techStack.map((tech) => (
                                                                <span
                                                                    key={tech}
                                                                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] border border-[#b89a68]/40 bg-[#faf5e9]/80 text-[#5d4f40]"
                                                                >
                                                                    {tech}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </ProjectLink>
                                        </TiltExhibitCard>
                                    </ParallaxLayer>
                                </Reveal>
                            );
                        })}
                    </div>
                </section>
            </div>
        </div>
    );
}

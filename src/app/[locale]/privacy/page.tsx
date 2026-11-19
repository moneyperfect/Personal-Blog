import { setRequestLocale } from 'next-intl/server';
import { PaperImprint, PluckableRedThread } from '@/components/craft';
import { localizedMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
    const { locale } = await params;
    return localizedMetadata('/privacy', locale, { title: '隐私政策' });
}

const sections = [
    {
        title: '信息收集',
        text: '本站仅收集你自愿提供的联系信息，以及用于改进浏览体验的匿名访问统计数据。',
    },
    {
        title: '信息使用',
        text: '收集的数据仅用于了解内容阅读情况、优化站点性能与响应你的主动联系，不做商业售卖。',
    },
    {
        title: '信息保护',
        text: '我们采取合理的技术与权限隔离措施保护相关数据，不会向无关第三方出售或共享。',
    },
    {
        title: '联系与撤回',
        text: '如对隐私条款有任何疑问，可通过页脚微信号或邮箱直接联系我。',
    },
];

export default async function PrivacyPage({ params }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);

    return (
        <div className="page-shell">
            <div className="page-container page-width-content">
                <header className="page-header">
                    <PaperImprint className="hidden sm:block absolute top-2 right-0 w-[140px] aspect-[6/5] opacity-40 -z-10" />
                    <p className="editorial-section-num text-xs mb-3">LEGAL · 01</p>
                    <h1 className="page-title">隐私政策</h1>
                    <p className="page-description">最后更新：2026 年 11 月</p>
                    <div className="mt-6">
                        <PluckableRedThread />
                    </div>
                </header>

                <section className="section pb-16 space-y-5">
                    {sections.map((section, idx) => (
                        <article key={section.title} className="exhibit-card p-6 sm:p-8">
                            <div className="flex items-baseline gap-3 mb-2.5">
                                <span className="editorial-section-num text-sm text-[#a12e22]">
                                    {String(idx + 1).padStart(2, '0')}
                                </span>
                                <h2 className="text-xl font-bold text-[#20170f]">
                                    {section.title}
                                </h2>
                            </div>
                            <p className="text-[15.5px] leading-8 text-[#5d4f40] pl-0 sm:pl-8">
                                {section.text}
                            </p>
                        </article>
                    ))}
                </section>
            </div>
        </div>
    );
}

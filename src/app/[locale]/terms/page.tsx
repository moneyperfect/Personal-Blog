import { setRequestLocale } from 'next-intl/server';
import { PaperImprint, PluckableRedThread } from '@/components/craft';
import { localizedMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
    const { locale } = await params;
    return localizedMetadata('/terms', locale, { title: '服务条款' });
}

const sections = [
    {
        title: '使用说明',
        text: '访问并使用 nasbuild.dev 即表示你同意遵守本条款；条款可能随站点演进而适时更新。',
    },
    {
        title: '内容与署名',
        text: '站点上的文章、代码实验与视觉模型默认保留署名权；如需转载或二次使用，请注明出处或提前联系。',
    },
    {
        title: '交易与观点声明',
        text: '站内任何关于加密货币、市场或博弈的记录仅代表个人观察与复盘，不构成任何形式的投资建议。',
    },
    {
        title: '免责声明',
        text: '站内工具、实验项目与文章均按“现状”提供，使用过程中产生的风险由使用者自行承担。',
    },
];

export default async function TermsPage({ params }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);

    return (
        <div className="page-shell">
            <div className="page-container page-width-content">
                <header className="page-header">
                    <PaperImprint className="hidden sm:block absolute top-2 right-0 w-[140px] aspect-[6/5] opacity-40 -z-10" />
                    <p className="editorial-section-num text-xs mb-3">LEGAL · 02</p>
                    <h1 className="page-title">服务条款</h1>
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

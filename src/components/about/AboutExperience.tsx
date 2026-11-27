'use client';

import { ChapterNavigator, CharmPendant3D, type ChapterItem } from '@/components/craft';
import AboutDeskSection from './AboutDeskSection';
import AboutHero from './AboutHero';
import AboutLifeModules from './AboutLifeModules';
import AboutSkillRail from './AboutSkillRail';
import type { AboutPageContent } from './types';

interface AboutExperienceProps {
    locale: string;
    content: AboutPageContent;
}

const ABOUT_CHAPTERS: ChapterItem[] = [
    { id: 'about-intro', num: '01', label: '序言' },
    { id: 'about-desk', num: '02', label: '案头' },
    { id: 'about-toolbox', num: '03', label: '工具与路' },
    { id: 'about-architect', num: '04', label: '性格截面' },
    { id: 'about-works', num: '05', label: '作品集' },
];

export default function AboutExperience({ locale, content }: AboutExperienceProps) {
    return (
        <div className="about-page-root relative">
            <div className="about-container relative">
                {/* Full-width unclipped bookmark ribbon charm emerging directly from the Header bottom hairline */}
                <CharmPendant3D
                    charmId="01_nas"
                    anchorRatio={0.86}
                    ribbonDrop={1.42}
                    scaleMultiplier={0.94}
                />
                <AboutHero content={content.hero} />
                <AboutDeskSection content={content.desk} />
                <AboutSkillRail content={content.skills} />
                <AboutLifeModules locale={locale} content={content} />
            </div>
            <ChapterNavigator chapters={ABOUT_CHAPTERS} />
        </div>
    );
}

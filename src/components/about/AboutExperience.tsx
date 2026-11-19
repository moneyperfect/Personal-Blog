'use client';

import { CharmPendant3D } from '@/components/craft';
import AboutDeskSection from './AboutDeskSection';
import AboutHero from './AboutHero';
import AboutLifeModules from './AboutLifeModules';
import AboutSkillRail from './AboutSkillRail';
import type { AboutPageContent } from './types';

interface AboutExperienceProps {
    locale: string;
    content: AboutPageContent;
}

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
        </div>
    );
}

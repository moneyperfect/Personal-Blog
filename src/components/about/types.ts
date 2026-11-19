export interface AboutHeroContent {
    pageTitle: string;
    pageSubtitle: string;
    floatingPills: string[];
    avatarSrc: string;
    avatarAlt: string;
    aboutKicker: string;
    aboutTitle: string;
    aboutSubtitle: string;
    idealLabel: string;
    idealHeadline: string;
    idealBody: string;
}

export interface AboutDeskQuote {
    source: string;
    quote: string;
    note: string;
}

export interface AboutDeskContent {
    eyebrow: string;
    title: string;
    subtitle: string;
    quotes: AboutDeskQuote[];
    craftLabel: string;
    craftTitle: string;
    craftBody: string;
    rhythmLabel: string;
    rhythmTitle: string;
    rhythmBody: string;
    noteLabel: string;
    noteBody: string;
    noteSign: string;
}

export interface AboutCareerTimelineItem {
    date: string;
    title: string;
    description: string;
    progress: string;
}

export interface AboutSkillContent {
    label: string;
    title: string;
    summary: string;
    careerLabel: string;
    careerTitle: string;
    careerTimeline: AboutCareerTimelineItem[];
    careerLegend: string;
    careerStart: string;
    careerEnd: string;
}

export interface AboutPersonalityContent {
    label: string;
    title: string;
    code: string;
    notePrefix: string;
    noteLinkLabel: string;
    noteLinkHref: string;
    noteSuffix: string;
    photoLabel: string;
    photoSrc: string;
    photoAlt: string;
}

export interface AboutWorkExhibit {
    title: string;
    summary: string;
    meta: string;
    href: string;
}

export interface AboutInfoContent {
    aboutTitle: string;
    aboutParagraphs: string[];
    educationTitle: string;
    educationBody: string;
    currentTitle: string;
    currentBody: string;
}

export interface AboutSupportContent {
    title: string;
    intro: string;
    supporters: Array<{ name: string; amount: string; note: string }>;
    ctaTitle: string;
    ctaBody: string;
    primaryCta: string;
    secondaryCta: string;
}

export interface AboutPageContent {
    hero: AboutHeroContent;
    desk: AboutDeskContent;
    skills: AboutSkillContent;
    personality: AboutPersonalityContent;
    worksTitle: string;
    works: AboutWorkExhibit[];
    info: AboutInfoContent;
}

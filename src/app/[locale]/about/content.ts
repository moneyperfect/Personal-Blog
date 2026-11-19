import type { AboutPageContent } from '@/components/about/types';
import { ABOUT_PROFILE_MEDIA_DEFAULTS, type AboutProfileMedia } from '@/lib/about-profile-media';
import { localizedMetadata } from '@/lib/seo';

const zhContent: AboutPageContent = {
    hero: {
        pageTitle: '关于 Nas',
        pageSubtitle: '几段切面，慢慢认识。',
        floatingPills: ['INTJ', '博弈', '斯多葛', 'AI 工具', '市场交易', '网球与健身'],
        avatarSrc: ABOUT_PROFILE_MEDIA_DEFAULTS.avatarUrl,
        avatarAlt: 'Nas 的头像',
        aboutKicker: '认识一下',
        aboutTitle: '我是 Nas，先看清再动手。',
        aboutSubtitle:
            '平时爱琢磨事物背后的结构，也喜欢自己搭些顺手的小东西。不太习惯待在某一个固定位置里，哪里有意思，就顺着往哪边多走几步。',
        idealLabel: '这阵子',
        idealHeadline: '一边做事，一边生活。',
        idealBody:
            '这段时间把精力分给了内容、交易和 AI 工具；合上电脑以后，大部分时候都在训练、球场，或者陪身边重要的人。',
    },
    desk: {
        eyebrow: 'DESK NOTES',
        title: '案头几样东西',
        subtitle: '比起列一份履历，这些大概更能说明我平时在看什么、在做什么。',
        quotes: [
            {
                source: '爱比克泰德 · 斯多葛',
                quote: '让人困扰的不是事情本身，而是我们对事情的看法。',
                note: '分清可控与不可控，把力气省下来留给前者。',
            },
            {
                source: '博弈与现实视角',
                quote: '先看清局面原本的样子，再决定怎么落子。',
                note: '少一点一厢情愿，多看激励、结构和人性的真实流向。',
            },
        ],
        craftLabel: '手边事',
        craftTitle: '工具与判断',
        craftBody:
            '用 AI 把想法缩短到能跑起来的距离，也在公开市场的波动里练习克制与下注。两种事看似无关，本质上都在反复验证同一个问题：自己的判断是否经得起现实。',
        rhythmLabel: '球场与铁片',
        rhythmTitle: '身体的诚实反馈',
        rhythmBody:
            '力量训练和网球有一点很像——没什么捷径，也骗不了自己。状态在不在，下一次起杠和挥拍马上就能感觉出来。',
        noteLabel: '随手记',
        noteBody: '屏幕里的事可以折腾很久，但真正让生活站得住的，大多不在屏幕上。',
        noteSign: '— Nas',
    },
    skills: {
        label: 'TOOLBOX',
        title: '常用工具',
        summary: '顺手的工具能省下很多力气，把时间留给判断本身。',
        careerLabel: 'TIMELINE',
        careerTitle: '这两年',
        careerTimeline: [
            {
                date: '2025.05',
                title: '换一种方式做事',
                description: '开始把 AI 真正接进日常，试着用更轻的方式把想法落成能跑的成品。',
                progress: '18%',
            },
            {
                date: '2026 至今',
                title: '慢慢铺开',
                description: '一边做内容与交易，一边维护自己的站点和小产品，生活也渐渐有了自己的节奏。',
                progress: '82%',
            },
        ],
        careerLegend: 'RED THREAD',
        careerStart: '2025',
        careerEnd: '现在',
    },
    personality: {
        label: 'MBTI',
        title: '建筑师',
        code: 'INTJ',
        notePrefix: '在 ',
        noteLinkLabel: '16personalities',
        noteLinkHref: 'https://www.16personalities.com/',
        noteSuffix: ' 里叫建筑师——习惯先理清结构，再决定下一步。',
        photoLabel: 'PORTRAIT · NAS',
        photoSrc: ABOUT_PROFILE_MEDIA_DEFAULTS.portraitUrl,
        photoAlt: 'Nas 的人物照片',
    },
    worksTitle: '做过的东西',
    works: [
        {
            title: 'VibeImg',
            summary: 'AI 生图工具，内置常用素材模板，72 小时从想法跑到第一个付费用户。',
            meta: 'AI Product',
            href: '/projects/vibeimg.html',
        },
        {
            title: '个人网站 · Red Thread',
            summary: '你现在看到的这个站点，棉纸、红绳与几枚挂在上面的 3D 小物件。',
            meta: 'WebGL / Next.js',
            href: '/zh/projects/personal-brand-site',
        },
        {
            title: '更多项目与实验',
            summary: '一些零散的工具、代码和交互实验都收在项目页里。',
            meta: 'Archive',
            href: '/zh/projects',
        },
    ],
    info: {
        aboutTitle: '写在最后',
        aboutParagraphs: [
            '这个地方没什么宏大的计划。想到什么就写下来，想做什么就搭出来，过一阵子回头看，大概就能看见自己走过的轨迹。',
            '如果你刚好对这里写的某件事感兴趣，页脚留了微信号，有空可以聊聊。',
        ],
        educationTitle: '教育背景',
        educationBody: '天津工业大学 · 信息系统',
        currentTitle: '日常重心',
        currentBody: '内容 · 交易 · AI 工具 · 健身与网球',
    },
};

function withProfileMedia(content: AboutPageContent, media: AboutProfileMedia): AboutPageContent {
    return {
        ...content,
        hero: {
            ...content.hero,
            avatarSrc: ABOUT_PROFILE_MEDIA_DEFAULTS.avatarUrl,
        },
        personality: {
            ...content.personality,
            photoSrc: media.portraitUrl || content.personality.photoSrc,
        },
    };
}

export function getAboutContent(_locale: string, media: AboutProfileMedia): AboutPageContent {
    return withProfileMedia(zhContent, media);
}

export function getAboutMetadata(locale: string) {
    return localizedMetadata('/about', locale, {
        title: '关于 Nas',
        description: '我是 Nas，认识一下。关于我的几段切面、书桌笔记与近况。',
    });
}

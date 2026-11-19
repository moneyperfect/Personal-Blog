import type { IconType } from 'react-icons';
import {
    SiClaude,
    SiFramer,
    SiGooglegemini,
    SiNextdotjs,
    SiObsidian,
    SiOpenai,
    SiPerplexity,
    SiReact,
    SiSupabase,
    SiTailwindcss,
    SiTypescript,
    SiVercel,
} from 'react-icons/si';

export interface TechStackEntry {
    label: string;
    icon: IconType;
    color: string;
    note: string;
}

export const techStack: TechStackEntry[] = [
    { label: 'Claude', icon: SiClaude, color: '#D97757', note: '主力写代码、推敲结构与日常协作。' },
    { label: 'ChatGPT', icon: SiOpenai, color: '#2c2116', note: '快速发散、检索与做视觉/生图实验。' },
    { label: 'Gemini', icon: SiGooglegemini, color: '#4A78E0', note: '长上下文分析与多模态辅助。' },
    { label: 'Perplexity', icon: SiPerplexity, color: '#1E8D9E', note: '查一手信息与市场资料。' },
    { label: 'Obsidian', icon: SiObsidian, color: '#6E4BC4', note: '平时记笔记、整理阅读摘录的本子。' },
    { label: 'Next.js', icon: SiNextdotjs, color: '#20170f', note: '搭建这个站点与各类 Web 工具。' },
    { label: 'React', icon: SiReact, color: '#2B8FB3', note: '写交互界面与组件逻辑。' },
    { label: 'TypeScript', icon: SiTypescript, color: '#2E6CB0', note: '让代码结构保持清楚、少踩坑。' },
    { label: 'Tailwind', icon: SiTailwindcss, color: '#1B8DA1', note: '快速调整排版、间距与视觉细节。' },
    { label: 'Framer', icon: SiFramer, color: '#2C59B8', note: '做带阻尼和物理手感的交互动效。' },
    { label: 'Supabase', icon: SiSupabase, color: '#2D9B6A', note: '存文章数据、媒体文件与轻后台。' },
    { label: 'Vercel', icon: SiVercel, color: '#20170f', note: '推送即上线，省去运维折腾。' },
];

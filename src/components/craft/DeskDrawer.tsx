'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Feather, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';
import { useStudyStudio } from './StudyStudioProvider';

interface FortuneSlip {
    num: string;
    quote: string;
    source: string;
}

const FORTUNE_SLIPS: FortuneSlip[] = [
    {
        num: '签 · 01',
        quote: '把注意力留在自己能改的那一小块地上，其余交给时间。',
        source: '《沉思录》· 案头摘录',
    },
    {
        num: '签 · 02',
        quote: '先做出一个能跑起来的粗坯，再慢慢打磨边角。',
        source: '书房工程备忘',
    },
    {
        num: '签 · 03',
        quote: '真正重要的决定，往往不需要立刻表态。',
        source: '市场与博弈笔记',
    },
    {
        num: '签 · 04',
        quote: '好工具让人忘掉工具本身，只剩下思考的流畅。',
        source: '《黑客与画家》旁批',
    },
    {
        num: '签 · 05',
        quote: '在喧闹处保持克制，在无人处保持手艺。',
        source: '书房夜灯随记',
    },
    {
        num: '签 · 06',
        quote: '如果一件事三天后还想做，那就认真把它做完。',
        source: 'INTJ 行动准绳',
    },
    {
        num: '签 · 07',
        quote: '少看即时涨跌，多看复利方向。',
        source: '《反脆弱》折角页',
    },
    {
        num: '签 · 08',
        quote: '打完一场球再回头看刚才的焦虑，多半已经散了。',
        source: '球场日常',
    },
];

/**
 * Pull-Out Walnut & Green-Baize Study Desk Drawer (#2).
 * Drag the brass pull ring downward past the latch (or click) to slide open
 * Nas's hidden desk compartments: Stoic Brass Coin, Bamboo Fortune Slips, and Wax-Seal Correspondence.
 */
export function DeskDrawer() {
    const reduceMotion = useReducedMotion();
    const { playSound, openLetter } = useStudyStudio();

    const [open, setOpen] = useState(false);
    const [pullOffset, setPullOffset] = useState(0);
    const dragRef = useRef<{ active: boolean; startY: number }>({ active: false, startY: 0 });

    // Stoic coin state
    const [coinSpinning, setCoinSpinning] = useState(false);
    const [coinFace, setCoinFace] = useState<'act' | 'pause'>('act');
    const [coinSpinCount, setCoinSpinCount] = useState(0);

    // Fortune slip state
    const [shakingTube, setShakingTube] = useState(false);
    const [slipIndex, setSlipIndex] = useState<number | null>(null);

    const toggleDrawer = (next?: boolean) => {
        setOpen((prev) => {
            const target = typeof next === 'boolean' ? next : !prev;
            playSound('drawer', 1);
            return target;
        });
    };

    const handlePullPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
        dragRef.current = { active: true, startY: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const handlePullPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
        if (!dragRef.current.active) return;
        const dy = e.clientY - dragRef.current.startY;
        const clamped = open ? Math.max(-44, Math.min(12, dy)) : Math.max(-8, Math.min(54, dy));
        setPullOffset(clamped);
    };

    const handlePullPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
        if (!dragRef.current.active) return;
        const dy = e.clientY - dragRef.current.startY;
        dragRef.current.active = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
        setPullOffset(0);

        if (Math.abs(dy) < 8) {
            toggleDrawer();
            return;
        }
        if (!open && dy > 26) {
            toggleDrawer(true);
        } else if (open && dy < -24) {
            toggleDrawer(false);
        }
    };

    const tossStoicCoin = () => {
        if (coinSpinning) return;
        setCoinSpinning(true);
        playSound('coin', 1);
        const nextFace: 'act' | 'pause' = Math.random() < 0.5 ? 'act' : 'pause';
        setCoinSpinCount((c) => c + 1);
        window.setTimeout(() => {
            setCoinFace(nextFace);
            setCoinSpinning(false);
        }, reduceMotion ? 120 : 640);
    };

    const drawFortuneSlip = () => {
        if (shakingTube) return;
        setShakingTube(true);
        playSound('paper', 0.95);
        window.setTimeout(() => {
            setSlipIndex((prev) => {
                let next = Math.floor(Math.random() * FORTUNE_SLIPS.length);
                if (next === prev) next = (next + 1) % FORTUNE_SLIPS.length;
                return next;
            });
            setShakingTube(false);
        }, reduceMotion ? 100 : 380);
    };

    const activeSlip = slipIndex !== null ? FORTUNE_SLIPS[slipIndex] : null;

    return (
        <div className="relative mt-12">
            {/* Architectural Brushed-Brass Mortise Edge Pull */}
            <div className="relative flex flex-col items-center">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-[11px] h-px bg-gradient-to-r from-transparent via-[#b89a68]/45 to-transparent"
                />

                <button
                    type="button"
                    onPointerDown={handlePullPointerDown}
                    onPointerMove={handlePullPointerMove}
                    onPointerUp={handlePullPointerUp}
                    onPointerCancel={handlePullPointerUp}
                    aria-expanded={open}
                    aria-label={open ? '收起案底暗格' : '向下拉动或点击开启案底暗格'}
                    style={{
                        transform: `translate3d(0, ${(pullOffset * 0.4).toFixed(1)}px, 0)`,
                    }}
                    className="group relative z-10 inline-flex flex-col items-center gap-2 px-6 pb-2 transition-transform duration-150 cursor-grab active:cursor-grabbing select-none touch-none"
                >
                    {/* Machined brass escutcheon plate with recessed walnut grip slot */}
                    <span className="flex h-[22px] w-[76px] items-center justify-center rounded-sm border border-[#b89a68]/70 bg-[linear-gradient(180deg,#e9d6ad_0%,#c7a265_55%,#9f7b42_100%)] shadow-[0_3px_10px_rgba(32,23,15,0.18),inset_0_1px_0_rgba(255,250,240,0.65)] transition-all duration-200 group-hover:w-[88px] group-hover:border-[#a12e22]/75">
                        <span className="h-[4px] w-9 rounded-full bg-[#2c1f15] shadow-[inset_0_1px_2px_rgba(0,0,0,0.65)] transition-colors group-hover:bg-[#7f2017]" />
                    </span>

                    <span className="font-serif text-[11px] tracking-[0.26em] text-[#8b7b69] transition-colors group-hover:text-[#962e23]">
                        {open
                            ? '合上暗格'
                            : pullOffset > 14
                              ? '松手拉开…'
                              : '案底暗格'}
                    </span>
                </button>
            </div>

            {/* Walnut & Deep-Green Felt Drawer Compartment */}
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="mt-5 rounded-xl border-2 border-[#b89a68]/55 bg-[#20160f] p-3.5 sm:p-5 shadow-[inset_0_12px_30px_rgba(0,0,0,0.55),0_20px_44px_-22px_rgba(0,0,0,0.6)]">
                            {/* Green baize lined tray */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-lg border border-[#b89a68]/30 bg-[#1a2921] p-4 sm:p-5 text-[#f2eadb]">
                                {/* Compartment 1: Stoic Brass Coin */}
                                <div className="flex flex-col justify-between rounded-lg border border-[#b89a68]/25 bg-[#14201a]/90 p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-[10px] tracking-[0.18em] text-[#c9a66b]">
                                            01 · STOIC COIN
                                        </span>
                                        <span className="text-[10px] text-[#9fb2a5]">犹豫时抛一枚</span>
                                    </div>

                                    <div className="my-4 flex flex-col items-center gap-3 [perspective:700px]">
                                        <motion.button
                                            type="button"
                                            onClick={tossStoicCoin}
                                            animate={
                                                reduceMotion
                                                    ? undefined
                                                    : coinSpinning
                                                      ? {
                                                            y: [0, -34, 0],
                                                            rotateX: [0, 720, 1080],
                                                            scale: [1, 1.12, 1],
                                                        }
                                                      : { y: 0, rotateX: 0, scale: 1 }
                                            }
                                            transition={{ duration: 0.64, ease: [0.22, 1, 0.36, 1] }}
                                            key={coinSpinCount}
                                            aria-label="抛起斯多葛黄铜决策硬币"
                                            className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border-2 border-[#e3b566] shadow-[0_10px_22px_rgba(0,0,0,0.45),inset_0_0_12px_rgba(255,244,214,0.35)] cursor-pointer select-none"
                                            style={{
                                                background:
                                                    'radial-gradient(circle at 32% 28%, #ebd094 0%, #b8904c 58%, #775726 100%)',
                                            }}
                                        >
                                            <span className="font-display text-sm font-bold text-[#20170f]">
                                                {coinFace === 'act' ? '去做' : '再想'}
                                            </span>
                                            <span className="font-mono text-[8px] tracking-[0.18em] text-[#3a2815]">
                                                {coinFace === 'act' ? 'ACT' : 'PAUSE'}
                                            </span>
                                        </motion.button>

                                        <p className="text-center text-xs leading-5 text-[#c7d3ca]">
                                            {coinFace === 'act'
                                                ? '把犹豫换成最小的一次动手。'
                                                : '先区分可控与不可控，再落子。'}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={tossStoicCoin}
                                        className="w-full rounded-md border border-[#b89a68]/35 bg-[#203329] py-1.5 text-[11px] text-[#e3d6be] hover:border-[#e3b566] hover:text-[#faf5e9] transition-colors cursor-pointer"
                                    >
                                        点击抛起硬币
                                    </button>
                                </div>

                                {/* Compartment 2: Bamboo Fortune Slip Tube */}
                                <div className="flex flex-col justify-between rounded-lg border border-[#b89a68]/25 bg-[#14201a]/90 p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-[10px] tracking-[0.18em] text-[#c9a66b]">
                                            02 · STUDY SLIP
                                        </span>
                                        <span className="text-[10px] text-[#9fb2a5]">书房抽一签</span>
                                    </div>

                                    <div className="my-3 flex min-h-[112px] items-center justify-center">
                                        <AnimatePresence mode="wait">
                                            {activeSlip ? (
                                                <motion.div
                                                    key={activeSlip.num}
                                                    initial={
                                                        reduceMotion
                                                            ? false
                                                            : { opacity: 0, y: 12, rotate: -2 }
                                                    }
                                                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                                                    exit={
                                                        reduceMotion
                                                            ? undefined
                                                            : { opacity: 0, y: -8 }
                                                    }
                                                    className="w-full rounded-md border border-[#b89a68]/50 bg-[#faf5e9] px-3.5 py-3 text-[#20170f] shadow-md"
                                                >
                                                    <span className="font-mono text-[9.5px] tracking-[0.16em] text-[#a12e22]">
                                                        {activeSlip.num}
                                                    </span>
                                                    <p className="mt-1 font-serif text-[13px] leading-relaxed font-medium">
                                                        “{activeSlip.quote}”
                                                    </p>
                                                    <p className="mt-1.5 text-right text-[10.5px] text-[#776653]">
                                                        — {activeSlip.source}
                                                    </p>
                                                </motion.div>
                                            ) : (
                                                <motion.div
                                                    animate={
                                                        shakingTube && !reduceMotion
                                                            ? { rotate: [-5, 5, -4, 4, 0] }
                                                            : { rotate: 0 }
                                                    }
                                                    transition={{ duration: 0.35 }}
                                                    className="flex flex-col items-center gap-2 text-center text-[#b7c6bc]"
                                                >
                                                    <Sparkles className="h-6 w-6 text-[#e3b566]" />
                                                    <span className="text-xs leading-5">
                                                        签筒里藏着 8 张案头棉纸摘录
                                                    </span>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={drawFortuneSlip}
                                        className="w-full rounded-md border border-[#b89a68]/35 bg-[#203329] py-1.5 text-[11px] text-[#e3d6be] hover:border-[#e3b566] hover:text-[#faf5e9] transition-colors cursor-pointer"
                                    >
                                        {activeSlip ? '再摇一签' : '摇出一张棉纸签'}
                                    </button>
                                </div>

                                {/* Compartment 3: Wax-Seal Stationery */}
                                <div className="flex flex-col justify-between rounded-lg border border-[#b89a68]/25 bg-[#14201a]/90 p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-[10px] tracking-[0.18em] text-[#c9a66b]">
                                            03 · LETTER
                                        </span>
                                        <span className="text-[10px] text-[#9fb2a5]">书房寄信</span>
                                    </div>

                                    <div className="my-3 space-y-2.5">
                                        <button
                                            type="button"
                                            onClick={openLetter}
                                            className="flex w-full items-center gap-2.5 rounded-md border border-[#c9a66b]/45 bg-[#261c14] px-3 py-3 text-left text-xs text-[#faf5e9] hover:border-[#e3b566] hover:bg-[#32241a] transition-colors cursor-pointer"
                                        >
                                            <Feather className="h-4 w-4 text-[#d86153] shrink-0" />
                                            <div>
                                                <span className="block font-medium">写一封火漆信</span>
                                                <span className="text-[10px] text-[#b4a591]">
                                                    折纸封缄 · 长按压下朱砂火漆印
                                                </span>
                                            </div>
                                        </button>
                                        <p className="text-[11px] leading-5 text-[#9fb2a5]">
                                            把想说的话折进棉纸信封，按住印章滴蜡封口，直接寄到我的案头。
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={openLetter}
                                        className="w-full rounded-md border border-[#b89a68]/35 bg-[#203329] py-1.5 text-[11px] text-[#e3d6be] hover:border-[#e3b566] hover:text-[#faf5e9] transition-colors cursor-pointer"
                                    >
                                        展开信笺纸
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

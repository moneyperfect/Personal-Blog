'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Feather, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useStudyStudio } from './StudyStudioProvider';

type LetterStage = 'write' | 'fold' | 'seal' | 'sent';

/**
 * Interactive Wax-Seal Correspondence Ritual (#5).
 * 1) Write on warm ruled cotton stationery -> 2) Fold letter along 3D creases
 * into envelope -> 3) Press & hold 900ms to melt crimson wax & stamp brass 'N' seal.
 */
export function WaxSealLetterModal() {
    const { letterOpen, setLetterOpen, playSound } = useStudyStudio();
    const reduceMotion = useReducedMotion();

    const [stage, setStage] = useState<LetterStage>('write');
    const [sender, setSender] = useState('');
    const [message, setMessage] = useState('');
    const [errorText, setErrorText] = useState('');
    const [waxProgress, setWaxProgress] = useState(0);
    const [holdingSeal, setHoldingSeal] = useState(false);

    const holdStartRef = useRef(0);
    const holdRafRef = useRef(0);
    const submittingRef = useRef(false);

    const resetModal = () => {
        window.cancelAnimationFrame(holdRafRef.current);
        setStage('write');
        setSender('');
        setMessage('');
        setErrorText('');
        setWaxProgress(0);
        setHoldingSeal(false);
        submittingRef.current = false;
    };

    const handleClose = () => {
        window.cancelAnimationFrame(holdRafRef.current);
        setLetterOpen(false);
        window.setTimeout(resetModal, 260);
    };

    useEffect(() => {
        return () => {
            window.cancelAnimationFrame(holdRafRef.current);
        };
    }, []);

    const handleFold = () => {
        if (message.trim().length < 2) {
            setErrorText('至少写下两个字再封缄吧。');
            return;
        }
        setErrorText('');
        playSound('paper', 1);
        setStage('fold');
        window.setTimeout(() => {
            setStage('seal');
        }, reduceMotion ? 160 : 880);
    };

    const completeSealAndSend = async () => {
        if (submittingRef.current) return;
        submittingRef.current = true;
        setHoldingSeal(false);
        setWaxProgress(1);
        playSound('stamp', 1.1);

        try {
            await fetch('/api/letter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sender: sender.trim().slice(0, 60) || '匿名访客',
                    message: message.trim().slice(0, 1200),
                }),
            });
        } catch {
            // Keep ritual graceful even offline
        }

        window.setTimeout(() => {
            playSound('paper', 0.85);
            setStage('sent');
        }, 420);
    };

    const startSealHold = () => {
        if (stage !== 'seal' || submittingRef.current) return;
        setHoldingSeal(true);
        holdStartRef.current = performance.now();

        if (reduceMotion) {
            void completeSealAndSend();
            return;
        }

        const durationMs = 880;
        const step = (now: number) => {
            const p = Math.min(1, (now - holdStartRef.current) / durationMs);
            setWaxProgress(p);
            if (p >= 1) {
                void completeSealAndSend();
                return;
            }
            holdRafRef.current = window.requestAnimationFrame(step);
        };
        holdRafRef.current = window.requestAnimationFrame(step);
    };

    const cancelSealHold = () => {
        if (submittingRef.current) return;
        setHoldingSeal(false);
        window.cancelAnimationFrame(holdRafRef.current);
        setWaxProgress(0);
    };

    return (
        <AnimatePresence>
            {letterOpen && (
                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label="写一封火漆信"
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0 }}
                    className="fixed inset-0 z-[75] flex items-center justify-center bg-[#18120d]/65 p-4 backdrop-blur-sm"
                    onClick={handleClose}
                >
                    <motion.div
                        onClick={(e) => e.stopPropagation()}
                        initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.97 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="relative w-full max-w-[500px] overflow-hidden rounded-xl border border-[#b89a68]/60 bg-[#faf5e9] text-[#20170f] shadow-[0_28px_72px_-16px_rgba(16,11,8,0.62)]"
                    >
                        {/* Top stationery header */}
                        <div className="flex items-center justify-between border-b border-[#b89a68]/30 px-6 py-4">
                            <div className="flex items-center gap-2.5">
                                <Feather className="h-4 w-4 text-[#a12e22]" />
                                <span className="font-mono text-[11px] tracking-[0.2em] text-[#776653] uppercase">
                                    WAX-SEAL LETTER · 书房信笺
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={handleClose}
                                aria-label="关闭信笺"
                                className="rounded-full p-1 text-[#776653] hover:bg-[#b89a68]/15 hover:text-[#20170f] transition-colors cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="p-6 sm:p-7">
                            {stage === 'write' && (
                                <div className="space-y-4">
                                    <div>
                                        <label
                                            htmlFor="wax-letter-sender"
                                            className="block font-mono text-[10px] tracking-[0.16em] text-[#8b7b69] uppercase"
                                        >
                                            落款 / 联系方式（选填）
                                        </label>
                                        <input
                                            id="wax-letter-sender"
                                            type="text"
                                            maxLength={60}
                                            value={sender}
                                            onChange={(e) => setSender(e.target.value)}
                                            placeholder="称呼、邮箱或微信号"
                                            className="mt-1.5 w-full rounded-md border border-[#b89a68]/40 bg-[#fcf8ef] px-3 py-2 text-sm text-[#20170f] placeholder:text-[#9c8c78] focus:border-[#a12e22] focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="wax-letter-body"
                                            className="block font-mono text-[10px] tracking-[0.16em] text-[#8b7b69] uppercase"
                                        >
                                            信笺正文
                                        </label>
                                        <textarea
                                            id="wax-letter-body"
                                            rows={5}
                                            maxLength={1200}
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            placeholder="写一句路过书房的想法、对某篇文章的共鸣，或者随便聊聊……"
                                            style={{
                                                backgroundImage:
                                                    'repeating-linear-gradient(transparent 0, transparent 27px, rgba(184,154,104,0.22) 28px)',
                                                lineHeight: '28px',
                                            }}
                                            className="mt-1.5 w-full resize-none rounded-md border border-[#b89a68]/40 bg-[#fcf8ef] px-3.5 py-2 text-[14.5px] text-[#20170f] placeholder:text-[#9c8c78] focus:border-[#a12e22] focus:outline-none"
                                        />
                                    </div>

                                    {errorText && (
                                        <p className="text-xs text-[#a12e22]">{errorText}</p>
                                    )}

                                    <div className="flex items-center justify-between pt-2">
                                        <span className="text-xs text-[#8b7b69]">
                                            下一步：三折装入信封并盖上火漆印
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleFold}
                                            className="inline-flex items-center gap-2 rounded-full bg-[#20170f] px-5 py-2 text-xs font-medium tracking-[0.06em] text-[#faf5e9] hover:bg-[#a12e22] transition-colors cursor-pointer"
                                        >
                                            <span>折入信封</span>
                                            <Send className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {stage === 'fold' && (
                                <div className="flex min-h-[250px] flex-col items-center justify-center gap-5 [perspective:900px]">
                                    <motion.div
                                        initial={{ rotateX: 0, scale: 1 }}
                                        animate={{ rotateX: 68, scale: 0.88, y: 12 }}
                                        transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                                        className="w-full max-w-[320px] rounded-md border border-[#b89a68]/50 bg-[#fcf8ef] p-5 shadow-md"
                                    >
                                        <p className="line-clamp-3 font-serif text-sm leading-7 text-[#4e4236]">
                                            {message}
                                        </p>
                                        <div className="mt-4 h-px w-full border-t border-dashed border-[#b89a68]/50" />
                                    </motion.div>
                                    <p className="font-mono text-xs tracking-[0.16em] text-[#776653]">
                                        正在按折痕三折装入棉纸信封……
                                    </p>
                                </div>
                            )}

                            {stage === 'seal' && (
                                <div className="flex min-h-[268px] flex-col items-center justify-center gap-5">
                                    {/* Closed cotton envelope with interactive molten wax seal */}
                                    <div className="relative h-[182px] w-full max-w-[332px] overflow-hidden rounded-lg border border-[#b89a68]/55 bg-[#f2e8d5] shadow-[0_14px_30px_-14px_rgba(32,23,15,0.38)]">
                                        {/* Envelope V-flap lines */}
                                        <svg
                                            viewBox="0 0 332 182"
                                            className="pointer-events-none absolute inset-0 h-full w-full"
                                            aria-hidden="true"
                                        >
                                            <polygon
                                                points="0,0 166,104 332,0"
                                                fill="#faf3e3"
                                                stroke="rgba(184,154,104,0.52)"
                                                strokeWidth="1.2"
                                            />
                                            <line
                                                x1="0"
                                                y1="182"
                                                x2="132"
                                                y2="92"
                                                stroke="rgba(184,154,104,0.34)"
                                            />
                                            <line
                                                x1="332"
                                                y1="182"
                                                x2="200"
                                                y2="92"
                                                stroke="rgba(184,154,104,0.34)"
                                            />
                                        </svg>

                                        {/* Recipient ink line */}
                                        <span className="pointer-events-none absolute bottom-3 left-4 font-serif text-[11px] tracking-[0.12em] text-[#776653]">
                                            TO · NAS STUDY
                                        </span>

                                        {/* Wax pool + Brass N seal press button */}
                                        <button
                                            type="button"
                                            onPointerDown={startSealHold}
                                            onPointerUp={cancelSealHold}
                                            onPointerLeave={cancelSealHold}
                                            onPointerCancel={cancelSealHold}
                                            onKeyDown={(e) => {
                                                if (e.key === ' ' || e.key === 'Enter') {
                                                    e.preventDefault();
                                                    startSealHold();
                                                }
                                            }}
                                            onKeyUp={cancelSealHold}
                                            aria-label="按住不放一秒滴蜡并盖下火漆印章"
                                            className="absolute left-1/2 top-[102px] -translate-x-1/2 -translate-y-1/2 flex h-24 w-24 items-center justify-center rounded-full cursor-pointer select-none touch-none focus:outline-none"
                                        >
                                            {/* Molten crimson wax spreading organically */}
                                            <svg
                                                viewBox="0 0 100 100"
                                                style={{
                                                    transform: `scale(${(0.32 + waxProgress * 0.72).toFixed(3)})`,
                                                    opacity: 0.22 + waxProgress * 0.78,
                                                }}
                                                className="h-20 w-20 drop-shadow-[0_6px_12px_rgba(116,24,18,0.45)] transition-transform duration-75"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M50 8 C64 7,79 14,87 26 C95 39,94 58,86 72 C77 86,62 94,46 92 C31 90,15 82,10 66 C5 51,10 31,22 20 C31 11,39 9,50 8 Z"
                                                    fill="#9d271c"
                                                />
                                                <circle
                                                    cx="50"
                                                    cy="50"
                                                    r="29"
                                                    fill="none"
                                                    stroke="#c95b4e"
                                                    strokeOpacity="0.65"
                                                    strokeWidth="2.5"
                                                />
                                                <text
                                                    x="50"
                                                    y="59"
                                                    textAnchor="middle"
                                                    fill="#f7d7cd"
                                                    fontSize="28"
                                                    fontWeight="700"
                                                    fontFamily="Georgia, serif"
                                                >
                                                    N
                                                </text>
                                            </svg>

                                            {/* Hovering brass stamp ring */}
                                            <span
                                                style={{
                                                    transform: holdingSeal
                                                        ? 'scale(0.92)'
                                                        : 'scale(1)',
                                                }}
                                                className="pointer-events-none absolute inset-3 rounded-full border-2 border-dashed border-[#a12e22]/65 transition-transform"
                                            />
                                        </button>
                                    </div>

                                    <div className="flex flex-col items-center gap-1.5 text-center">
                                        <p className="text-sm font-medium text-[#20170f]">
                                            {waxProgress >= 1
                                                ? '火漆封印已成！'
                                                : holdingSeal
                                                  ? '正在融蜡压印，保持按住……'
                                                  : '按住信封中央印位不放，滴蜡盖下火漆印'}
                                        </p>
                                        <div className="h-1.5 w-44 overflow-hidden rounded-full bg-[#b89a68]/25">
                                            <div
                                                style={{ width: `${Math.round(waxProgress * 100)}%` }}
                                                className="h-full bg-[#a12e22] transition-[width] duration-75"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {stage === 'sent' && (
                                <motion.div
                                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex min-h-[240px] flex-col items-center justify-center gap-4 text-center"
                                >
                                    <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#a12e22] bg-[#a12e22]/10 text-[#a12e22]">
                                        <Check className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-display text-xl font-bold text-[#20170f]">
                                            信已封缄寄出
                                        </h3>
                                        <p className="mt-2 max-w-xs text-sm leading-7 text-[#6d5f4f]">
                                            这枚带着火漆印的信件已经送往书房案头。谢谢你愿意慢下来写这几句话。
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleClose}
                                        className="mt-2 rounded-full border border-[#b89a68]/55 px-5 py-1.5 text-xs text-[#5d4f40] hover:border-[#a12e22] hover:text-[#a12e22] transition-colors cursor-pointer"
                                    >
                                        回到书房
                                    </button>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export function WaxSealLetterButton({ className = '' }: { className?: string }) {
    const { openLetter } = useStudyStudio();

    return (
        <button
            type="button"
            onClick={openLetter}
            className={`inline-flex items-center gap-2 rounded-full border border-[#b89a68]/55 bg-[#faf5e9]/85 px-4 py-1.5 text-xs font-medium tracking-[0.06em] text-[#5d4f40] hover:border-[#a12e22] hover:bg-[#a12e22] hover:text-[#faf5e9] transition-colors cursor-pointer ${className}`}
        >
            <Feather className="h-3.5 w-3.5" />
            <span>写一封火漆信</span>
        </button>
    );
}

'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Trash2, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useStudyStudio } from './StudyStudioProvider';

interface DogEarItem {
    path: string;
    title: string;
    scrollY: number;
    savedAt: string;
}

const DOG_EAR_KEY = 'nas-dog-ear-bookmarks';
const DOG_EAR_EVENT = 'nas:dog-ear-store';
const EMPTY_BOOKMARKS: DogEarItem[] = [];

let cachedRaw: string | null = null;
let cachedParsed: DogEarItem[] = EMPTY_BOOKMARKS;

function readDogEars(): DogEarItem[] {
    try {
        const raw = window.localStorage.getItem(DOG_EAR_KEY);
        if (raw === cachedRaw) return cachedParsed;
        cachedRaw = raw;
        if (!raw) {
            cachedParsed = EMPTY_BOOKMARKS;
            return cachedParsed;
        }
        const parsed = JSON.parse(raw);
        cachedParsed = Array.isArray(parsed) ? (parsed as DogEarItem[]) : EMPTY_BOOKMARKS;
        return cachedParsed;
    } catch {
        return EMPTY_BOOKMARKS;
    }
}

function writeDogEars(items: DogEarItem[]) {
    try {
        const nextRaw = JSON.stringify(items);
        cachedRaw = nextRaw;
        cachedParsed = items;
        window.localStorage.setItem(DOG_EAR_KEY, nextRaw);
    } catch {
        // ignore storage quota
    }
    window.dispatchEvent(new Event(DOG_EAR_EVENT));
}

function subscribeDogEars(cb: () => void) {
    window.addEventListener(DOG_EAR_EVENT, cb);
    window.addEventListener('storage', cb);
    return () => {
        window.removeEventListener(DOG_EAR_EVENT, cb);
        window.removeEventListener('storage', cb);
    };
}

function resolveDefaultPeelTarget(pathname: string): { href: string; label: string; title: string } {
    if (pathname.startsWith('/zh/about')) {
        return { href: '/zh/projects', label: '翻至下一章', title: '项目陈列馆 · Projects' };
    }
    if (pathname.startsWith('/zh/projects')) {
        return { href: '/zh/blog', label: '翻至下一章', title: '精装文章目录 · Blog' };
    }
    if (pathname.startsWith('/zh/blog/')) {
        return { href: '/zh/blog', label: '翻回目录', title: '全部文章目录 · Blog' };
    }
    return { href: '/zh/about', label: '翻至下一章', title: '关于 Nas · About' };
}

/**
 * Tactile Book Page Corners (#3):
 * 1) Top-right Dog-Ear corner: click to physically fold a corner & store reading scroll position.
 * 2) Bottom-right Interactive Page Peel: grab & drag diagonally to peel back the cotton page,
 *    revealing the next destination underneath; release past threshold to turn the page.
 */
export function PageCornerCraft() {
    const pathname = usePathname();
    const router = useRouter();
    const reduceMotion = useReducedMotion();
    const { playSound } = useStudyStudio();

    const bookmarks = useSyncExternalStore(subscribeDogEars, readDogEars, () => EMPTY_BOOKMARKS);
    const isFolded = bookmarks.some((b) => b.path === pathname);

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [peelSize, setPeelSize] = useState(44);
    const [peeling, setPeeling] = useState(false);
    const [peelTarget, setPeelTarget] = useState(() => resolveDefaultPeelTarget(pathname));

    const peelDragRef = useRef<{ active: boolean; startX: number; startY: number }>({
        active: false,
        startX: 0,
        startY: 0,
    });

    // Discover optional page-specific next destination marker (`data-page-peel-href`)
    useEffect(() => {
        const timer = window.setTimeout(() => {
            const marker = document.querySelector<HTMLElement>('[data-page-peel-href]');
            if (marker) {
                const href = marker.getAttribute('data-page-peel-href');
                const title = marker.getAttribute('data-page-peel-title');
                const label = marker.getAttribute('data-page-peel-label') || '翻至下一篇';
                if (href && title) {
                    setPeelTarget({ href, label, title });
                    return;
                }
            }
            setPeelTarget(resolveDefaultPeelTarget(pathname));
        }, 80);
        return () => window.clearTimeout(timer);
    }, [pathname]);

    const toggleDogEar = () => {
        playSound('paper', 0.95);
        if (isFolded) {
            writeDogEars(bookmarks.filter((b) => b.path !== pathname));
            return;
        }
        const rawTitle = document.title.split('|')[0]?.trim() || pathname;
        const entry: DogEarItem = {
            path: pathname,
            title: rawTitle,
            scrollY: Math.round(window.scrollY),
            savedAt: new Date().toLocaleDateString('zh-CN'),
        };
        writeDogEars([entry, ...bookmarks.filter((b) => b.path !== pathname)].slice(0, 8));
    };

    const jumpToBookmark = (item: DogEarItem) => {
        setDrawerOpen(false);
        playSound('paper', 0.8);
        if (item.path === pathname) {
            window.scrollTo({ top: item.scrollY, behavior: 'smooth' });
            return;
        }
        router.push(item.path);
        window.setTimeout(() => {
            window.scrollTo({ top: item.scrollY, behavior: 'smooth' });
        }, 380);
    };

    const handlePeelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        peelDragRef.current = { active: true, startX: e.clientX, startY: e.clientY };
        setPeeling(true);
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const handlePeelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!peelDragRef.current.active) return;
        const dx = Math.max(0, peelDragRef.current.startX - e.clientX);
        const dy = Math.max(0, peelDragRef.current.startY - e.clientY);
        const dist = Math.hypot(dx, dy);
        setPeelSize(Math.min(220, Math.max(44, 44 + dist * 0.92)));
    };

    const handlePeelPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!peelDragRef.current.active) return;
        peelDragRef.current.active = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
        const shouldTurn = peelSize >= 122;
        const tapped = peelSize <= 50;
        setPeeling(false);
        setPeelSize(44);

        if (shouldTurn) {
            playSound('paper', 1.15);
            router.push(peelTarget.href);
        } else if (tapped) {
            // Brief teasing peel hint on tap so visitors immediately feel it's draggable
            setPeelSize(88);
            playSound('paper', 0.65);
            window.setTimeout(() => setPeelSize(44), 380);
        }
    };

    const readyToTurn = peelSize >= 122;

    return (
        <>
            {/* 1. Top-Right Dog-Ear Paper Corner Bookmark */}
            <div className="fixed top-[66px] right-0 z-30 flex flex-col items-end">
                <button
                    type="button"
                    onClick={toggleDogEar}
                    aria-pressed={isFolded}
                    aria-label={isFolded ? '展开本页折角书签' : '在此折一页书角记住阅读位置'}
                    title={isFolded ? '已折角收藏（点击展平）' : '折一页书角（记住当前位置）'}
                    className="group relative h-[44px] w-[44px] cursor-pointer overflow-hidden focus:outline-none"
                >
                    <span
                        aria-hidden="true"
                        style={{
                            clipPath: 'polygon(100% 0, 0 0, 100% 100%)',
                        }}
                        className={`block h-full w-full transition-all duration-300 ${
                            isFolded
                                ? 'bg-[#a12e22]/15'
                                : 'bg-transparent group-hover:bg-[#b89a68]/12'
                        }`}
                    />
                    {/* Folded triangular cotton flap */}
                    <span
                        aria-hidden="true"
                        style={{
                            width: isFolded ? '38px' : '20px',
                            height: isFolded ? '38px' : '20px',
                            clipPath: 'polygon(0 0, 0 100%, 100% 100%)',
                        }}
                        className={`dog-ear-flap absolute top-0 right-0 transition-all duration-300 ease-out shadow-[-3px_4px_10px_rgba(32,23,15,0.22)] ${
                            isFolded
                                ? 'bg-gradient-to-bl from-[#efe4ce] to-[#d9c7a6] border-l border-b border-[#a12e22]/55'
                                : 'bg-gradient-to-bl from-[#f4ebd9] to-[#dfd1b5] opacity-70 group-hover:opacity-100 group-hover:scale-110'
                        }`}
                    />
                </button>

                {bookmarks.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setDrawerOpen((v) => !v)}
                        aria-expanded={drawerOpen}
                        aria-label={`打开折角书签夹（共 ${bookmarks.length} 页）`}
                        className="mt-1 mr-1.5 inline-flex items-center gap-1 rounded-l-full border border-r-0 border-[#b89a68]/50 bg-[#faf5e9]/92 px-2 py-1 text-[10px] font-mono text-[#a12e22] shadow-sm backdrop-blur-sm hover:bg-[#a12e22] hover:text-[#faf5e9] transition-colors cursor-pointer"
                    >
                        <Bookmark className="h-3 w-3" />
                        <span>{bookmarks.length}</span>
                    </button>
                )}

                <AnimatePresence>
                    {drawerOpen && (
                        <motion.div
                            initial={reduceMotion ? false : { opacity: 0, x: 14 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={reduceMotion ? undefined : { opacity: 0, x: 14 }}
                            transition={{ duration: 0.2 }}
                            className="chapter-drawer dark-chapter-menu mt-2 mr-3 w-[260px] rounded-xl border border-[color:var(--brass-line)] p-3 shadow-xl backdrop-blur-md"
                        >
                            <div className="mb-2 flex items-center justify-between border-b border-[color:var(--brass-line)] pb-1.5">
                                <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--muted)]">
                                    DOG-EARS · 折角书签夹
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setDrawerOpen(false)}
                                    aria-label="关闭书签夹"
                                    className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </div>
                            <ul className="space-y-1.5">
                                {bookmarks.map((item) => (
                                    <li
                                        key={item.path}
                                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-[#b89a68]/12"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => jumpToBookmark(item)}
                                            className="min-w-0 flex-1 text-left cursor-pointer"
                                        >
                                            <span className="block truncate text-xs font-medium text-[var(--ink)]">
                                                {item.title}
                                            </span>
                                            <span className="block font-mono text-[10px] text-[var(--muted)]">
                                                {item.savedAt} · 位置 {item.scrollY}px
                                            </span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                writeDogEars(
                                                    bookmarks.filter((b) => b.path !== item.path),
                                                )
                                            }
                                            aria-label={`移除 ${item.title} 折角`}
                                            className="p-1 text-[var(--muted)] hover:text-[#a12e22] cursor-pointer"
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* 2. Bottom-Right Interactive Page-Peel Corner */}
            <div
                role="button"
                tabIndex={0}
                aria-label={`按住向左上拖拽掀开纸角翻页至 ${peelTarget.title}`}
                title={`按住向左上拉掀页 → ${peelTarget.title}`}
                onPointerDown={handlePeelPointerDown}
                onPointerMove={handlePeelPointerMove}
                onPointerUp={handlePeelPointerUp}
                onPointerCancel={handlePeelPointerUp}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        playSound('paper', 1.1);
                        router.push(peelTarget.href);
                    }
                }}
                style={{
                    width: `${peelSize}px`,
                    height: `${peelSize}px`,
                }}
                className={`fixed right-0 bottom-0 z-30 select-none touch-none ${
                    peeling ? 'cursor-grabbing' : 'cursor-grab'
                } ${peeling ? '' : 'transition-[width,height] duration-300 ease-out'}`}
            >
                {/* Under-page revealed when corner peels back */}
                <div
                    style={{
                        clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
                    }}
                    className={`absolute inset-0 flex flex-col items-end justify-end p-3 text-right transition-colors ${
                        readyToTurn
                            ? 'bg-[#a12e22] text-[#faf5e9]'
                            : 'bg-[#2a2018] text-[#efe6d6]'
                    }`}
                >
                    {peelSize > 74 && (
                        <div className="max-w-[74%] space-y-0.5 pointer-events-none">
                            <span className="block font-mono text-[9px] tracking-[0.16em] opacity-80">
                                {readyToTurn ? '松手翻页 →' : peelTarget.label}
                            </span>
                            <span className="block truncate font-display text-[11.5px] font-bold">
                                {peelTarget.title}
                            </span>
                        </div>
                    )}
                </div>

                {/* Curled back-of-paper cotton flap along the diagonal fold */}
                <div
                    aria-hidden="true"
                    style={{
                        clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                        background:
                            'linear-gradient(135deg, #f8f1e2 0%, #e7dac2 55%, #cbb897 100%)',
                    }}
                    className="page-peel-flap pointer-events-none absolute top-0 left-0 h-full w-full shadow-[-6px_-6px_18px_rgba(32,23,15,0.22)]"
                />
            </div>
        </>
    );
}

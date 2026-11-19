'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface CottonContactNoteProps {
    eyebrow?: string;
    headlinePrefix?: string;
    headlineAccent?: string;
    intro?: string;
    wechatId?: string;
    className?: string;
}

/**
 * Homepage-identical cotton-paper WeChat contact note pinned with a brass paperclip
 * and crimson thread bow. Pivots subtly around the clip when hovered or clicked.
 */
export function CottonContactNote({
    eyebrow = '很高兴，你找到了这里',
    headlinePrefix = '我是 Nas，',
    headlineAccent = '认识一下。',
    intro = '如果刚好看到投缘的东西，有空可以聊聊。',
    wechatId = 'Different709world',
    className = '',
}: CottonContactNoteProps) {
    const reduceMotion = useReducedMotion();
    const [copied, setCopied] = useState(false);
    const [feedback, setFeedback] = useState('点击复制微信号，在微信中添加朋友。');

    const handleCopy = async () => {
        let ok = false;
        try {
            await navigator.clipboard.writeText(wechatId);
            ok = true;
        } catch {
            const textarea = document.createElement('textarea');
            textarea.value = wechatId;
            textarea.readOnly = true;
            textarea.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;font-size:16px;';
            document.body.append(textarea);
            textarea.select();
            try {
                ok = document.execCommand('copy');
            } catch {
                ok = false;
            }
            textarea.remove();
        }

        if (ok) {
            setCopied(true);
            setFeedback('已复制。打开微信 → 添加朋友 → 粘贴搜索。');
            window.setTimeout(() => setCopied(false), 2600);
        } else {
            setFeedback('请手动选中微信号复制，再到微信添加朋友。');
        }
    };

    return (
        <motion.aside
            aria-label="微信联系便签"
            initial={reduceMotion ? false : { rotate: -2.2 }}
            whileHover={reduceMotion ? undefined : { rotate: -0.4, y: -2 }}
            whileTap={reduceMotion ? undefined : { rotate: -2.8 }}
            transition={{ type: 'spring', stiffness: 210, damping: 16 }}
            style={{ transformOrigin: '88% 8%' }}
            className={`cotton-note relative w-full max-w-[410px] ${className}`}
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src="/assets/contact/red-thread-clip-v1.webp"
                alt=""
                aria-hidden="true"
                width={72}
                height={108}
                className="cotton-note-clip"
            />
            <p className="cotton-note-eyebrow">{eyebrow}</p>
            <h3 className="cotton-note-title">
                {headlinePrefix}
                <span className="cotton-note-hello">{headlineAccent}</span>
            </h3>
            <p className="cotton-note-intro">{intro}</p>

            <div className="flex flex-wrap items-center gap-3.5">
                <button
                    type="button"
                    onClick={handleCopy}
                    className="cotton-note-primary"
                >
                    <span>{copied ? '已复制' : '加我微信'}</span>
                    <span aria-hidden="true">{copied ? '✓' : '→'}</span>
                </button>

                <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={`复制微信号 ${wechatId}`}
                    className="cotton-note-id"
                >
                    <span className="cotton-note-id-label">微信号</span>
                    <span className="cotton-note-id-value" dir="ltr">
                        {wechatId}
                    </span>
                    {copied ? (
                        <Check className="h-4 w-4 text-[#962e23]" />
                    ) : (
                        <Copy className="h-4 w-4 opacity-75" />
                    )}
                </button>
            </div>

            <p className="cotton-note-feedback" role="status" aria-live="polite">
                {feedback}
            </p>
        </motion.aside>
    );
}

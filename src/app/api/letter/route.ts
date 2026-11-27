import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { hasSupabaseAdminConfig, supabaseAdmin } from '@/lib/supabase';

export async function POST(request: NextRequest) {
    const ip =
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        request.headers.get('x-real-ip') ||
        'local';

    const limit = checkRateLimit(`study-letter:${ip}`, {
        limit: 5,
        windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
        return NextResponse.json(
            { ok: false, error: '寄信太频繁，请稍后再试。' },
            { status: 429 },
        );
    }

    let body: { sender?: unknown; message?: unknown };
    try {
        body = (await request.json()) as { sender?: unknown; message?: unknown };
    } catch {
        return NextResponse.json({ ok: false, error: '无效的请求格式。' }, { status: 400 });
    }

    const sender = typeof body.sender === 'string' ? body.sender.trim().slice(0, 60) : '匿名访客';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';

    if (message.length < 2) {
        return NextResponse.json({ ok: false, error: '信件内容过短。' }, { status: 400 });
    }

    if (hasSupabaseAdminConfig) {
        try {
            const { error } = await supabaseAdmin.from('study_letters').insert({
                sender: sender || '匿名访客',
                message,
                created_at: new Date().toISOString(),
            });
            if (!error) {
                return NextResponse.json({ ok: true, stored: 'supabase' });
            }
            console.warn('[study-letter] supabase insert fallback:', error.message);
        } catch (err) {
            console.warn('[study-letter] supabase request fallback:', err);
        }
    }

    // Graceful fallback when `study_letters` table has not been provisioned yet
    console.info('[study-letter] received sealed letter:', {
        sender: sender || '匿名访客',
        length: message.length,
    });
    return NextResponse.json({ ok: true, stored: 'logged' });
}

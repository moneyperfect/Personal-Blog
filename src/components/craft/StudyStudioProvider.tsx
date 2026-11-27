'use client';

import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
} from 'react';
import { playTactileSound, type TactileSoundKind } from './sound-engine';

interface StudyStudioContextValue {
    soundEnabled: boolean;
    toggleSound: () => void;
    playSound: (kind: TactileSoundKind, intensity?: number) => void;
    letterOpen: boolean;
    setLetterOpen: (next: boolean) => void;
    openLetter: () => void;
}

const StudyStudioContext = createContext<StudyStudioContextValue>({
    soundEnabled: false,
    toggleSound: () => {},
    playSound: () => {},
    letterOpen: false,
    setLetterOpen: () => {},
    openLetter: () => {},
});

const SOUND_STORAGE_KEY = 'nas-study-sound';
const SOUND_EVENT = 'nas:sound-store';

function readStoredSound(): boolean {
    try {
        return window.localStorage.getItem(SOUND_STORAGE_KEY) === 'on';
    } catch {
        return false;
    }
}

function subscribeSound(cb: () => void) {
    window.addEventListener(SOUND_EVENT, cb);
    window.addEventListener('storage', cb);
    return () => {
        window.removeEventListener(SOUND_EVENT, cb);
        window.removeEventListener('storage', cb);
    };
}

export function useStudyStudio(): StudyStudioContextValue {
    return useContext(StudyStudioContext);
}

export function StudyStudioProvider({ children }: { children: ReactNode }) {
    const soundEnabled = useSyncExternalStore(subscribeSound, readStoredSound, () => false);
    const soundRef = useRef(soundEnabled);
    const [letterOpen, setLetterOpen] = useState(false);

    useEffect(() => {
        soundRef.current = soundEnabled;
    }, [soundEnabled]);

    const playSound = useCallback((kind: TactileSoundKind, intensity = 1) => {
        if (!soundRef.current) return;
        playTactileSound(kind, intensity);
    }, []);

    const toggleSound = useCallback(() => {
        const next = !readStoredSound();
        soundRef.current = next;
        try {
            window.localStorage.setItem(SOUND_STORAGE_KEY, next ? 'on' : 'off');
        } catch {
            // ignore storage errors
        }
        window.dispatchEvent(new Event(SOUND_EVENT));
        if (next) {
            playTactileSound('bell', 1);
        }
    }, []);

    const openLetter = useCallback(() => {
        setLetterOpen(true);
        if (soundRef.current) {
            playTactileSound('paper', 0.9);
        }
    }, []);

    useEffect(() => {
        const onThreadPluck = (e: Event) => {
            if (!soundRef.current) return;
            const detail = (e as CustomEvent<{ impulse?: number }>).detail;
            const mag = Math.min(1.2, Math.max(0.45, Math.abs(detail?.impulse ?? 0.8)));
            playTactileSound('thread', mag);
        };

        const onThemeChange = () => {
            if (!soundRef.current) return;
            playTactileSound('lamp', 1);
        };

        const onBrassChime = () => {
            if (!soundRef.current) return;
            playTactileSound('brass', 1);
        };

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setLetterOpen(false);
            }
        };

        window.addEventListener('nas:thread-pluck', onThreadPluck);
        window.addEventListener('nas:theme-change', onThemeChange);
        window.addEventListener('nas:brass-chime', onBrassChime);
        window.addEventListener('keydown', onKeyDown);

        return () => {
            window.removeEventListener('nas:thread-pluck', onThreadPluck);
            window.removeEventListener('nas:theme-change', onThemeChange);
            window.removeEventListener('nas:brass-chime', onBrassChime);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, []);

    const value = useMemo<StudyStudioContextValue>(
        () => ({
            soundEnabled,
            toggleSound,
            playSound,
            letterOpen,
            setLetterOpen,
            openLetter,
        }),
        [soundEnabled, toggleSound, playSound, letterOpen, openLetter],
    );

    return <StudyStudioContext.Provider value={value}>{children}</StudyStudioContext.Provider>;
}

export type LocalOneShotAudioRole = 'bell' | 'shankh' | 'damaru' | 'chime';
export type LocalAartiAudioRole = 'aarti-shiv' | 'aarti-jagdish';
export type LocalAudioRole = LocalOneShotAudioRole | LocalAartiAudioRole;

export interface LocalAudioClipSpec {
  /** Public URL relative to site root (served from public/audio/...) */
  url: string;
  /** Optional fallback URL if primary is renamed or missing */
  fallbackUrl?: string;
  /** Playback gain trim multiplier so all assets blend harmoniously */
  gainTrim: number;
  /** Optional start offset in seconds (for one-shot buffer playback) */
  offsetSec?: number;
  /** Optional maximum playback duration in seconds (for crisp one-shot clips) */
  maxDurationSec?: number;
  /** Optional fade-out tail in seconds when trimmed */
  fadeOutSec?: number;
  /** Whether to stop a previous instance of the same role before re-triggering */
  monophonic?: boolean;
  /** Whether to loop (for long Aarti tracks) */
  loop?: boolean;
}

/**
 * Local devotional audio asset configuration (served from `public/audio/`).
 * Any missing, renamed, or unreadable file falls back cleanly to procedural
 * WebAudio synthesis without throwing errors or breaking the build.
 */
export const LOCAL_AUDIO_CONFIG: Record<LocalAudioRole, LocalAudioClipSpec> = {
  bell: {
    url: '/audio/bell.mp3',
    fallbackUrl: '/assets/aistudio/freesound_community-indian-temple-bell-68150_5155ecf0.mp3',
    gainTrim: 0.95,
    // Crisp resonant initial temple bell strike with smooth fade-out before background room chatter
    offsetSec: 0,
    maxDurationSec: 4.5,
    fadeOutSec: 1.15,
    monophonic: false,
  },
  shankh: {
    url: '/audio/shankh.mp3',
    fallbackUrl: '/assets/aistudio/Mahabharat_Shankh_7895ad8a.mp3',
    gainTrim: 0.88,
    offsetSec: 0,
    maxDurationSec: 9.5,
    fadeOutSec: 1.4,
    monophonic: true,
  },
  damaru: {
    url: '/audio/damaru.mp3',
    fallbackUrl: '/assets/aistudio/_Damru_Instrumental_Ringtone__by_Fringster.com__8ac6459c.mp3',
    gainTrim: 0.86,
    offsetSec: 0,
    maxDurationSec: 4.8,
    fadeOutSec: 0.85,
    monophonic: true,
  },
  chime: {
    // Optional drop-in temple chime file; silently uses procedural chime if not present
    url: '/audio/chime.mp3',
    gainTrim: 0.8,
    offsetSec: 0,
    maxDurationSec: 3.0,
    fadeOutSec: 0.5,
    monophonic: false,
  },
  'aarti-shiv': {
    url: '/audio/aarti-shiv.mp3',
    fallbackUrl:
      '/assets/aistudio/Om_Jai_Shiv_Omkara__Lord_Shiva_Aarti__ANURADHA_PAUDWAL__Aarti__Full_Audio_afc77275.mp3',
    gainTrim: 0.92,
    loop: true,
  },
  'aarti-jagdish': {
    // Optional drop-in file for Om Jai Jagdish Hare; falls back to rich procedural melody if absent
    url: '/audio/aarti-jagdish.mp3',
    gainTrim: 0.92,
    loop: true,
  },
};

export const AUDIBLE_MIN_DEFAULTS = {
  master: 0.78,
  ambient: 0.65,
  bell: 0.85,
  drone: 0.35,
  aarti: 0.75,
} as const;

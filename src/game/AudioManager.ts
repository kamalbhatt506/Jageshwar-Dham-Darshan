import {
  AartiTrackId,
  AudioDiagnosticsSnapshot,
  AudioSourceMode,
  AudioVolumes,
  FootstepSurface,
  SeasonType,
  TempleActivityPhase,
  TimeOfDay,
  WeatherType,
} from '../data/types';
import {
  AUDIBLE_MIN_DEFAULTS,
  LOCAL_AUDIO_CONFIG,
  LocalAartiAudioRole,
  LocalAudioClipSpec,
  LocalAudioRole,
  LocalOneShotAudioRole,
} from '../data/audioConfig';
import { streamCenterX } from './prng';

interface MelodyNote {
  freq: number; // Hz (0 = gentle rest)
  beats: number;
  chime?: boolean; // Optional subtle temple chime accent on phrase start
}

// Traditional "Om Jai Jagdish Hare" devotional melody (Bilawal / C Major, ~92 BPM)
const JAGDISH_AARTI_MELODY: MelodyNote[] = [
  // Om Jai Jagdish Hare
  { freq: 261.63, beats: 1.5, chime: true }, // C4
  { freq: 261.63, beats: 0.5 }, // C4
  { freq: 261.63, beats: 0.5 }, // C4
  { freq: 246.94, beats: 0.5 }, // B3
  { freq: 261.63, beats: 1.0 }, // C4
  { freq: 293.66, beats: 1.0 }, // D4
  { freq: 329.63, beats: 1.5 }, // E4
  { freq: 0, beats: 0.5 },

  // Swami Jai Jagdish Hare
  { freq: 329.63, beats: 1.0, chime: true }, // E4
  { freq: 349.23, beats: 1.0 }, // F4
  { freq: 392.0, beats: 1.0 }, // G4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 349.23, beats: 0.5 }, // F4
  { freq: 329.63, beats: 1.0 }, // E4
  { freq: 293.66, beats: 2.5 }, // D4
  { freq: 0, beats: 0.5 },

  // Bhakt Janon Ke Sankat
  { freq: 329.63, beats: 0.5, chime: true }, // E4
  { freq: 349.23, beats: 0.5 }, // F4
  { freq: 392.0, beats: 1.0 }, // G4
  { freq: 440.0, beats: 1.0 }, // A4
  { freq: 392.0, beats: 1.0 }, // G4
  { freq: 349.23, beats: 0.5 }, // F4
  { freq: 329.63, beats: 1.0 }, // E4
  { freq: 0, beats: 0.5 },

  // Daas Janon Ke Sankat
  { freq: 293.66, beats: 0.5 }, // D4
  { freq: 329.63, beats: 0.5 }, // E4
  { freq: 349.23, beats: 1.0 }, // F4
  { freq: 392.0, beats: 1.0 }, // G4
  { freq: 349.23, beats: 0.5 }, // F4
  { freq: 329.63, beats: 0.5 }, // E4
  { freq: 293.66, beats: 1.5 }, // D4
  { freq: 0, beats: 0.5 },

  // Kshan Mein Door Kare
  { freq: 293.66, beats: 0.5, chime: true }, // D4
  { freq: 329.63, beats: 0.5 }, // E4
  { freq: 349.23, beats: 1.0 }, // F4
  { freq: 329.63, beats: 1.0 }, // E4
  { freq: 293.66, beats: 1.0 }, // D4

  // Om Jai Jagdish Hare (closing resolution)
  { freq: 261.63, beats: 1.5, chime: true }, // C4
  { freq: 293.66, beats: 0.5 }, // D4
  { freq: 329.63, beats: 0.5 }, // E4
  { freq: 293.66, beats: 0.5 }, // D4
  { freq: 261.63, beats: 1.0 }, // C4
  { freq: 246.94, beats: 0.5 }, // B3
  { freq: 261.63, beats: 2.5 }, // C4
  { freq: 0, beats: 1.0 },
];

// Peaceful "Shiv Aarti / Karpur Gauram" devotional melody (D Major / Kalyan-Bhakti, ~82 BPM)
const SHIV_AARTI_MELODY: MelodyNote[] = [
  // Karpur Gauram Karunavataram
  { freq: 293.66, beats: 1.0, chime: true }, // D4
  { freq: 329.63, beats: 1.0 }, // E4
  { freq: 369.99, beats: 1.5 }, // F#4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 440.0, beats: 1.5 }, // A4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 369.99, beats: 1.0 }, // F#4
  { freq: 329.63, beats: 1.0 }, // E4

  // Sansara Saram Bhujagendra Haram
  { freq: 329.63, beats: 1.0, chime: true }, // E4
  { freq: 369.99, beats: 1.0 }, // F#4
  { freq: 392.0, beats: 1.5 }, // G4
  { freq: 440.0, beats: 0.5 }, // A4
  { freq: 493.88, beats: 1.0 }, // B4
  { freq: 440.0, beats: 1.0 }, // A4
  { freq: 392.0, beats: 1.0 }, // G4
  { freq: 369.99, beats: 1.0 }, // F#4

  // Sada Vasantam Hridayaravinde
  { freq: 440.0, beats: 1.0, chime: true }, // A4
  { freq: 493.88, beats: 1.0 }, // B4
  { freq: 554.37, beats: 1.0 }, // C#5
  { freq: 587.33, beats: 1.5 }, // D5
  { freq: 554.37, beats: 0.5 }, // C#5
  { freq: 493.88, beats: 1.0 }, // B4
  { freq: 440.0, beats: 1.0 }, // A4
  { freq: 392.0, beats: 1.0 }, // G4

  // Bhavam Bhavani Sahitam Namami
  { freq: 369.99, beats: 1.0, chime: true }, // F#4
  { freq: 392.0, beats: 1.0 }, // G4
  { freq: 440.0, beats: 1.5 }, // A4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 369.99, beats: 1.0 }, // F#4
  { freq: 329.63, beats: 1.0 }, // E4
  { freq: 293.66, beats: 2.0 }, // D4

  // Om Jai Shiv Omkara (gentle Himalayan response cadence)
  { freq: 293.66, beats: 1.0, chime: true }, // D4
  { freq: 369.99, beats: 1.0 }, // F#4
  { freq: 440.0, beats: 1.5 }, // A4
  { freq: 440.0, beats: 0.5 }, // A4
  { freq: 493.88, beats: 1.0 }, // B4
  { freq: 440.0, beats: 1.0 }, // A4
  { freq: 392.0, beats: 1.0 }, // G4
  { freq: 369.99, beats: 1.0 }, // F#4
  { freq: 329.63, beats: 1.0 }, // E4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 369.99, beats: 0.5 }, // F#4
  { freq: 329.63, beats: 1.0 }, // E4
  { freq: 293.66, beats: 3.0 }, // D4
  { freq: 0, beats: 1.0 },
];

function clamp01(value: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, value));
}

interface ActiveOneShotHandle {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

/**
 * Hybrid Local + Procedural WebAudio API soundscape for Jageshwar Dham Virtual Darshan.
 * - Plays local devotional audio files placed in `public/audio/` (bell, shankh, damaru, aarti)
 *   whenever available, routed cleanly through volume & mute controls.
 * - Automatically and gracefully falls back to rich procedural WebAudio synthesis if any
 *   local file is missing, renamed, or unreadable—never throwing or breaking gameplay.
 * - Ensures AudioContext is lazily created & resumed on every sound trigger so temple bells,
 *   Shankh, Damaru, and Aarti melodies are always audible when unmuted.
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private bellGain: GainNode | null = null;
  private aartiGain: GainNode | null = null;
  private reverbSendGain: GainNode | null = null;
  private aartiReverbSendGain: GainNode | null = null;
  private reverbConvolver: ConvolverNode | null = null;
  private droneGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private streamGain: GainNode | null = null;
  private windGain: GainNode | null = null;

  private windSource: AudioBufferSourceNode | null = null;
  private windLfo: OscillatorNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private streamSource: AudioBufferSourceNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private warmDriveCurve: Float32Array<ArrayBuffer> | null = null;
  private droneOscs: OscillatorNode[] = [];
  private birdTimerId: number | null = null;

  // Local audio file buffer cache & streaming Aarti element state
  private decodedBuffers = new Map<LocalOneShotAudioRole, AudioBuffer>();
  private loadingBuffers = new Map<LocalOneShotAudioRole, Promise<AudioBuffer | null>>();
  private failedRoles = new Set<LocalAudioRole>();
  private warnedMessages = new Set<string>();
  private activeOneShots = new Set<ActiveOneShotHandle>();
  private activeMonophonicByRole = new Map<LocalOneShotAudioRole, ActiveOneShotHandle>();
  private activeAartiAudio: HTMLAudioElement | null = null;
  private activeAartiAudioGainTrim = 0.92;
  private aartiSessionToken = 0;
  private roleSources = new Map<'bell' | 'shankh' | 'aarti-shiv' | 'aarti-jagdish', AudioSourceMode>();
  private oneShotProbeInflight = new Map<'bell' | 'shankh', Promise<AudioSourceMode>>();
  private aartiProbeInflight = new Map<LocalAartiAudioRole, Promise<AudioSourceMode>>();

  // Procedural Aarti instrumental sequencer state
  private aartiPlaying = false;
  private aartiTrack: AartiTrackId = 'shiv';
  private aartiTimerId: number | null = null;
  private aartiNoteIndex = 0;
  private aartiNextNoteTime = 0;
  private aartiNextBeatTime = 0;
  private aartiBeatStep = 0;
  private aartiPadOscs: OscillatorNode[] = [];
  private aartiPadGain: GainNode | null = null;

  private initialized = false;
  private disposed = false;
  private muted = false;
  private droneEnabled = false;
  private meditationMode = false;
  private timeOfDay: TimeOfDay = 'morning';
  private templeActivity: TempleActivityPhase = 'morning-abhishek';
  private weather: WeatherType = 'clear';
  private season: SeasonType = 'spring';
  private spatialWindMul = 1.0;
  private spatialStreamGain = 0.08;
  private spatialTempleMul = 1.0;
  private volumes: AudioVolumes = {
    master: AUDIBLE_MIN_DEFAULTS.master,
    ambient: AUDIBLE_MIN_DEFAULTS.ambient,
    bell: AUDIBLE_MIN_DEFAULTS.bell,
    drone: AUDIBLE_MIN_DEFAULTS.drone,
    aarti: AUDIBLE_MIN_DEFAULTS.aarti,
  };
  private unlockListenersAttached = false;
  private boundGestureUnlock: (() => void) | null = null;

  private warnOnce(key: string, message: string, detail?: unknown): void {
    if (this.warnedMessages.has(key)) return;
    this.warnedMessages.add(key);
    if (detail !== undefined) {
      console.warn(`[AudioManager] ${message}`, detail);
    } else {
      console.warn(`[AudioManager] ${message}`);
    }
  }

  private attachGestureUnlockListeners(): void {
    if (this.unlockListenersAttached || this.disposed) return;
    this.unlockListenersAttached = true;
    this.boundGestureUnlock = () => {
      if (this.disposed) return;
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx
          .resume()
          .then(() => {
            if (!this.disposed && this.ctx?.state === 'running') {
              this.applyVolumes(true);
            }
          })
          .catch(() => {});
      }
      if (this.aartiPlaying && this.activeAartiAudio && this.activeAartiAudio.paused && !this.muted) {
        this.syncAartiElementVolume();
        void this.activeAartiAudio.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', this.boundGestureUnlock, { passive: true });
    window.addEventListener('touchstart', this.boundGestureUnlock, { passive: true });
    window.addEventListener('keydown', this.boundGestureUnlock, { passive: true });
  }

  private detachGestureUnlockListeners(): void {
    if (!this.unlockListenersAttached || !this.boundGestureUnlock) return;
    window.removeEventListener('pointerdown', this.boundGestureUnlock);
    window.removeEventListener('touchstart', this.boundGestureUnlock);
    window.removeEventListener('keydown', this.boundGestureUnlock);
    this.unlockListenersAttached = false;
    this.boundGestureUnlock = null;
  }

  /**
   * Initializes the WebAudio graph on user interaction and resumes if suspended.
   */
  public start(): void {
    if (this.disposed) return;

    if (this.initialized && this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch((err) => {
          this.warnOnce('autoplay-resume', 'AudioContext resume blocked by browser policy.', err);
        });
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      this.warnOnce('no-webaudio', 'WebAudio API is not available in this browser.');
      return;
    }

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.masterGain = ctx.createGain();
      this.ambientGain = ctx.createGain();
      this.bellGain = ctx.createGain();
      this.aartiGain = ctx.createGain();
      this.droneGain = ctx.createGain();
      this.rainGain = ctx.createGain();
      this.streamGain = ctx.createGain();

      // Set immediate non-zero initial gains before any ramps so the very first sound is audible
      const initialMaster = this.muted ? 0 : this.volumes.master;
      const initialBell = this.volumes.bell * this.spatialTempleMul;
      const initialAarti = this.volumes.aarti * this.spatialTempleMul;
      this.masterGain.gain.value = initialMaster;
      this.ambientGain.gain.value = this.volumes.ambient;
      this.bellGain.gain.value = initialBell;
      this.aartiGain.gain.value = initialAarti;
      this.droneGain.gain.value = this.droneEnabled ? Math.max(this.volumes.drone, 0.26) : 0;
      this.rainGain.gain.value = 0;
      this.streamGain.gain.value = this.spatialStreamGain;

      // Lush stereo Himalayan stone-courtyard reverb impulse (2.9s tail)
      this.reverbConvolver = ctx.createConvolver();
      this.reverbConvolver.buffer = this.createTempleReverbImpulse(ctx, 2.9, 2.5);
      this.reverbSendGain = ctx.createGain();
      this.reverbSendGain.gain.value = 0.34;

      // Primary instrument bus -> masterGain -> ctx.destination (+ subtle courtyard reverb send)
      this.bellGain.connect(this.masterGain);
      this.bellGain.connect(this.reverbSendGain);

      // Aarti bus -> masterGain -> ctx.destination (+ gentle courtyard reverb send)
      this.aartiReverbSendGain = ctx.createGain();
      this.aartiReverbSendGain.gain.value = 0.24;
      this.aartiGain.connect(this.masterGain);
      this.aartiGain.connect(this.aartiReverbSendGain);
      this.aartiReverbSendGain.connect(this.reverbConvolver);

      this.reverbSendGain.connect(this.reverbConvolver);
      this.reverbConvolver.connect(this.masterGain);

      this.ambientGain.connect(this.masterGain);
      this.droneGain.connect(this.masterGain);
      this.rainGain.connect(this.ambientGain);
      this.streamGain.connect(this.ambientGain);
      this.masterGain.connect(ctx.destination);

      this.noiseBuffer = this.createPinkNoiseBuffer(ctx, 4);
      this.warmDriveCurve = this.createSoftBrassDriveCurve();
      this.setupMountainWind(ctx);
      this.setupGentleRain(ctx);
      this.setupMountainStream(ctx);
      this.setupHarmonicDrone(ctx);
      this.applyVolumes(true);
      this.scheduleNextBirdChirp();

      this.initialized = true;
      this.attachGestureUnlockListeners();

      if (ctx.state === 'suspended') {
        void ctx
          .resume()
          .then(() => {
            if (!this.disposed && this.ctx?.state === 'running') {
              this.applyVolumes(true);
            }
          })
          .catch((err) => {
            this.warnOnce('autoplay-start', 'AudioContext awaits a user gesture to resume.', err);
          });
      }

      // Warm up local one-shot audio buffers in the background for instant bell/shankh/damaru taps
      this.preloadPrimaryOneShots();
    } catch (err) {
      this.warnOnce('init-failed', 'Failed to initialize WebAudio AudioContext.', err);
    }
  }

  private async ensureContextReady(): Promise<AudioContext | null> {
    if (this.disposed) return null;
    if (!this.initialized || !this.ctx) {
      this.start();
    }
    const ctx = this.ctx;
    if (!ctx) return null;

    let resumedNow = false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
        resumedNow = (ctx.state as AudioContextState) === 'running';
      } catch (err) {
        this.warnOnce('autoplay-blocked', 'Audio playback blocked until user interaction.', err);
      }
    }

    if ((ctx.state as AudioContextState) === 'running') {
      // Immediately enforce audible gain targets if freshly resumed so first strike is never silent
      this.applyVolumes(resumedNow);
    }
    return ctx;
  }

  private preloadPrimaryOneShots(): void {
    const roles: LocalOneShotAudioRole[] = ['bell', 'shankh', 'damaru'];
    roles.forEach((role) => {
      void this.loadOneShotBuffer(role);
    });
  }

  private async fetchAndDecodeBuffer(
    ctx: AudioContext,
    url: string
  ): Promise<AudioBuffer | null> {
    try {
      const response = await fetch(url, { cache: 'force-cache' });
      if (!response.ok) {
        return null;
      }
      const contentType = response.headers.get('content-type') || '';
      // Vite SPA fallback returns text/html for missing static files in dev
      if (contentType.includes('text/html')) {
        return null;
      }
      const arrayBuf = await response.arrayBuffer();
      if (!arrayBuf || arrayBuf.byteLength < 128) {
        return null;
      }
      // Clone buffer slice because decodeAudioData detaches the ArrayBuffer
      return await ctx.decodeAudioData(arrayBuf.slice(0));
    } catch {
      return null;
    }
  }

  private loadOneShotBuffer(role: LocalOneShotAudioRole): Promise<AudioBuffer | null> {
    if (this.disposed) return Promise.resolve(null);
    const cached = this.decodedBuffers.get(role);
    if (cached) return Promise.resolve(cached);
    if (this.failedRoles.has(role)) return Promise.resolve(null);

    const inflight = this.loadingBuffers.get(role);
    if (inflight) return inflight;

    const spec = LOCAL_AUDIO_CONFIG[role];
    const task = (async (): Promise<AudioBuffer | null> => {
      const ctx = this.ctx;
      if (!ctx || this.disposed) return null;

      let decoded = await this.fetchAndDecodeBuffer(ctx, spec.url);
      if (!decoded && spec.fallbackUrl) {
        decoded = await this.fetchAndDecodeBuffer(ctx, spec.fallbackUrl);
      }

      if (decoded && !this.disposed) {
        this.decodedBuffers.set(role, decoded);
        if (role === 'bell' || role === 'shankh') {
          this.roleSources.set(role, 'local');
        }
        return decoded;
      }

      this.failedRoles.add(role);
      if (role === 'bell' || role === 'shankh') {
        this.roleSources.set(role, 'procedural');
      }
      if (role !== 'chime') {
        this.warnOnce(
          `missing-${role}`,
          `Local audio file "${spec.url}" unavailable; using procedural WebAudio fallback.`
        );
      }
      return null;
    })().finally(() => {
      this.loadingBuffers.delete(role);
    });

    this.loadingBuffers.set(role, task);
    return task;
  }

  private stopOneShotHandle(handle: ActiveOneShotHandle, fadeSec = 0.045): void {
    this.activeOneShots.delete(handle);
    if (this.ctx) {
      const now = this.ctx.currentTime;
      try {
        handle.gain.gain.cancelScheduledValues(now);
        handle.gain.gain.setValueAtTime(Math.max(0.0001, handle.gain.gain.value), now);
        handle.gain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
        handle.source.stop(now + fadeSec + 0.02);
      } catch {
        try {
          handle.source.stop();
        } catch {
          // Already stopped
        }
      }
    } else {
      try {
        handle.source.stop();
      } catch {
        // Already stopped
      }
    }
  }

  private playDecodedBuffer(role: LocalOneShotAudioRole, buffer: AudioBuffer): boolean {
    if (!this.ctx || !this.bellGain || this.muted || this.disposed) return false;
    const ctx = this.ctx;
    const spec: LocalAudioClipSpec = LOCAL_AUDIO_CONFIG[role];

    if (spec.monophonic) {
      const prev = this.activeMonophonicByRole.get(role);
      if (prev) {
        this.stopOneShotHandle(prev, 0.05);
        this.activeMonophonicByRole.delete(role);
      }
    }

    const now = ctx.currentTime;
    const offset = Math.max(0, Math.min(spec.offsetSec ?? 0, Math.max(0, buffer.duration - 0.1)));
    const remaining = Math.max(0.1, buffer.duration - offset);
    const playDur = spec.maxDurationSec ? Math.min(remaining, spec.maxDurationSec) : remaining;
    const fadeOut = Math.min(spec.fadeOutSec ?? 0.35, playDur * 0.45);

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const clipGain = ctx.createGain();
    const targetGain = Math.max(0.05, spec.gainTrim);
    clipGain.gain.setValueAtTime(0.001, now);
    clipGain.gain.linearRampToValueAtTime(targetGain, now + 0.015);
    if (playDur > fadeOut + 0.03) {
      clipGain.gain.setValueAtTime(targetGain, now + playDur - fadeOut);
      clipGain.gain.exponentialRampToValueAtTime(0.0001, now + playDur);
    }

    src.connect(clipGain);
    clipGain.connect(this.bellGain);

    const handle: ActiveOneShotHandle = { source: src, gain: clipGain };
    this.activeOneShots.add(handle);
    if (spec.monophonic) {
      this.activeMonophonicByRole.set(role, handle);
    }

    src.onended = () => {
      this.activeOneShots.delete(handle);
      if (this.activeMonophonicByRole.get(role) === handle) {
        this.activeMonophonicByRole.delete(role);
      }
      try {
        src.disconnect();
        clipGain.disconnect();
      } catch {
        // Ignore disconnect errors on cleanup
      }
    };

    try {
      src.start(now, offset, playDur + 0.03);
      return true;
    } catch {
      this.activeOneShots.delete(handle);
      return false;
    }
  }

  private async playLocalOrProceduralOneShot(
    role: LocalOneShotAudioRole,
    proceduralFallback: () => void
  ): Promise<void> {
    if (this.muted || this.disposed) return;
    const ctx = await this.ensureContextReady();
    if (!ctx || !this.bellGain || this.muted || this.disposed) return;

    const cached = this.decodedBuffers.get(role);
    if (cached) {
      if (this.playDecodedBuffer(role, cached)) return;
    }

    if (!this.failedRoles.has(role)) {
      const loaded = await this.loadOneShotBuffer(role);
      if (loaded && !this.muted && !this.disposed) {
        if (this.playDecodedBuffer(role, loaded)) return;
      }
    }

    if (!this.muted && !this.disposed) {
      if (role === 'bell' || role === 'shankh') {
        this.roleSources.set(role, 'procedural');
      }
      proceduralFallback();
    }
  }

  private createSoftBrassDriveCurve(): Float32Array<ArrayBuffer> {
    const samples = 256;
    const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
    const curve = new Float32Array(buffer);
    const drive = 1.65;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
    }
    return curve;
  }

  private createTempleReverbImpulse(
    ctx: AudioContext,
    durationSec: number,
    decayCurve: number
  ): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      let prev2 = 0;
      const earlyOffsets = ch === 0 ? [0.024, 0.058, 0.112, 0.185] : [0.031, 0.071, 0.129, 0.21];
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decayCurve);
        const white = Math.random() * 2 - 1;
        prev = prev * 0.68 + white * 0.32;
        prev2 = prev2 * 0.55 + prev * 0.45;
        data[i] = prev2 * env * 0.56;
      }
      earlyOffsets.forEach((sec, idx) => {
        const sampleIdx = Math.floor(sec * ctx.sampleRate);
        if (sampleIdx < length) {
          data[sampleIdx] += (ch === 0 ? 0.2 : -0.2) * (1 - idx * 0.18);
        }
      });
    }
    return impulse;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const bufferSize = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.02) * 0.32;
    }
    return buffer;
  }

  private setupMountainWind(ctx: AudioContext): void {
    if (!this.ambientGain || !this.noiseBuffer) return;

    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 1.6;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 135;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const windOut = ctx.createGain();
    windOut.gain.value = 0.42 * this.spatialWindMul;

    source.connect(filter);
    filter.connect(windOut);
    windOut.connect(this.ambientGain);

    source.start();
    lfo.start();

    this.windGain = windOut;
    this.windSource = source;
    this.windLfo = lfo;
  }

  private setupGentleRain(ctx: AudioContext): void {
    if (!this.rainGain || !this.noiseBuffer) return;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1650;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 5200;

    source.connect(hp);
    hp.connect(lp);
    lp.connect(this.rainGain);
    source.start();
    this.rainSource = source;
  }

  private setupMountainStream(ctx: AudioContext): void {
    if (!this.streamGain || !this.noiseBuffer) return;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 820;
    bp.Q.value = 0.7;

    source.connect(bp);
    bp.connect(this.streamGain);
    source.start();
    this.streamSource = source;
  }

  private setupHarmonicDrone(ctx: AudioContext): void {
    if (!this.droneGain) return;
    const freqs = [136.1, 204.15, 272.2];
    const gains = [0.22, 0.12, 0.07];

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    lp.connect(this.droneGain);

    this.droneOscs = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;

      const g = ctx.createGain();
      g.gain.value = gains[idx];

      osc.connect(g);
      g.connect(lp);
      osc.start();
      return osc;
    });
  }

  private scheduleNextBirdChirp(): void {
    if (this.birdTimerId !== null) {
      window.clearTimeout(this.birdTimerId);
    }
    const delayMs = 3400 + Math.random() * 6800;
    this.birdTimerId = window.setTimeout(() => {
      if (this.ctx && this.ctx.state === 'running' && !this.muted) {
        if (this.timeOfDay !== 'night' && this.weather !== 'drizzle' && this.weather !== 'snow') {
          this.playBirdChirp();
        }
      }
      if (!this.disposed) {
        this.scheduleNextBirdChirp();
      }
    }, delayMs);
  }

  private playBirdChirp(): void {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const notes = Math.random() > 0.45 ? 2 : 3;
    const baseFreq = 2100 + Math.random() * 1100;

    for (let i = 0; i < notes; i++) {
      const start = now + i * (0.14 + Math.random() * 0.06);
      const dur = 0.09 + Math.random() * 0.06;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';

      const fStart = baseFreq * (1 + i * 0.08);
      const fPeak = fStart * (1.16 + Math.random() * 0.14);
      osc.frequency.setValueAtTime(fStart, start);
      osc.frequency.exponentialRampToValueAtTime(fPeak, start + dur * 0.5);
      osc.frequency.exponentialRampToValueAtTime(fStart * 0.94, start + dur);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + dur * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(this.ambientGain);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }
  }

  public playFootstep(surface: FootstepSurface, isRunning: boolean): void {
    if (!this.ctx || !this.ambientGain || !this.noiseBuffer || this.muted) return;
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const volScale = isRunning ? 1.25 : 0.85;
    const jitter = 0.9 + Math.random() * 0.2;

    if (surface === 'bridge') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.09);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.16 * volScale, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(g);
      g.connect(this.ambientGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (surface === 'stone') {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1150 * jitter;
      filter.Q.value = 2.2;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.14 * volScale, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.ambientGain);
      src.start(now, Math.random() * 2.5, 0.08);
    } else {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 640 * jitter;
      filter.Q.value = 0.9;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11 * volScale, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.ambientGain);
      src.start(now, Math.random() * 2.5, 0.13);
    }
  }

  /**
   * Temple Bell: plays `/audio/bell.mp3` when available, with rich procedural bronze bell fallback.
   */
  public ringTempleBell(): void {
    void this.playLocalOrProceduralOneShot('bell', () => this.playProceduralBell());
  }

  /** Alias for ringTempleBell(). */
  public playBell(): void {
    this.ringTempleBell();
  }

  private playProceduralBell(): void {
    if (!this.ctx || !this.bellGain || this.muted) return;

    const now = this.ctx.currentTime;
    const fundamental = 392.0;
    const partials: Array<[number, number, number]> = [
      [0.5, 0.34, 4.4],
      [1.0, 0.44, 3.8],
      [1.19, 0.22, 2.7],
      [1.5, 0.19, 2.3],
      [2.01, 0.22, 2.1],
      [2.76, 0.11, 1.3],
      [3.88, 0.065, 0.85],
    ];

    partials.forEach(([ratio, amp, decay]) => {
      if (!this.ctx || !this.bellGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * ratio, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(g);
      g.connect(this.bellGain);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
  }

  /**
   * Sacred Shankh (Conch Shell): plays `/audio/shankh.mp3` when available,
   * with deep multi-harmonic procedural Shankh fallback.
   */
  public playConchShankh(): void {
    void this.playLocalOrProceduralOneShot('shankh', () => this.playProceduralShankh());
  }

  /** Alias for playConchShankh(). */
  public playShankh(): void {
    this.playConchShankh();
  }

  private playProceduralShankh(): void {
    if (!this.ctx || !this.bellGain || this.muted) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 3.65;
    const f0 = 304 + (Math.random() - 0.5) * 10;

    const preMix = ctx.createGain();
    preMix.gain.value = 0.95;

    const shaper = ctx.createWaveShaper();
    if (this.warmDriveCurve) {
      shaper.curve = this.warmDriveCurve;
    }
    shaper.oversample = '2x';

    const shellBandpass = ctx.createBiquadFilter();
    shellBandpass.type = 'bandpass';
    shellBandpass.frequency.setValueAtTime(640, now);
    shellBandpass.frequency.exponentialRampToValueAtTime(920, now + 0.58);
    shellBandpass.frequency.setValueAtTime(890, now + dur - 0.9);
    shellBandpass.frequency.exponentialRampToValueAtTime(590, now + dur);
    shellBandpass.Q.value = 1.65;

    const bodyLowpass = ctx.createBiquadFilter();
    bodyLowpass.type = 'lowpass';
    bodyLowpass.frequency.setValueAtTime(1450, now);
    bodyLowpass.frequency.exponentialRampToValueAtTime(2450, now + 0.52);
    bodyLowpass.frequency.setValueAtTime(2200, now + dur - 0.95);
    bodyLowpass.frequency.exponentialRampToValueAtTime(1180, now + dur);
    bodyLowpass.Q.value = 1.1;

    const bpMix = ctx.createGain();
    bpMix.gain.value = 0.72;
    const lpMix = ctx.createGain();
    lpMix.gain.value = 0.66;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.1, now + 0.14);
    env.gain.linearRampToValueAtTime(0.46, now + 0.52);
    env.gain.linearRampToValueAtTime(0.48, now + 1.55);
    env.gain.linearRampToValueAtTime(0.38, now + dur - 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    preMix.connect(shaper);
    shaper.connect(shellBandpass);
    shaper.connect(bodyLowpass);
    shellBandpass.connect(bpMix);
    bodyLowpass.connect(lpMix);
    bpMix.connect(env);
    lpMix.connect(env);

    env.connect(this.bellGain);
    if (this.reverbConvolver) {
      const lushSend = ctx.createGain();
      lushSend.gain.value = 0.65;
      env.connect(lushSend);
      lushSend.connect(this.reverbConvolver);
    }

    const vibLfo = ctx.createOscillator();
    vibLfo.type = 'sine';
    vibLfo.frequency.setValueAtTime(4.1, now);
    vibLfo.frequency.linearRampToValueAtTime(5.1, now + 1.8);
    vibLfo.frequency.linearRampToValueAtTime(4.3, now + dur);

    const vibDepth = ctx.createGain();
    vibDepth.gain.setValueAtTime(0.4, now);
    vibDepth.gain.linearRampToValueAtTime(3.8, now + 1.05);
    vibDepth.gain.linearRampToValueAtTime(4.6, now + dur - 0.8);
    vibDepth.gain.linearRampToValueAtTime(1.5, now + dur);
    vibLfo.connect(vibDepth);

    const harmonicLayers: Array<{
      ratio: number;
      type: OscillatorType;
      detuneCents: number;
      gain: number;
    }> = [
      { ratio: 0.5, type: 'sine', detuneCents: -2, gain: 0.18 },
      { ratio: 1.0, type: 'triangle', detuneCents: -5, gain: 0.54 },
      { ratio: 1.0, type: 'sawtooth', detuneCents: 6, gain: 0.36 },
      { ratio: 2.0, type: 'sawtooth', detuneCents: 4, gain: 0.4 },
      { ratio: 3.0, type: 'triangle', detuneCents: -7, gain: 0.32 },
      { ratio: 5.0, type: 'sine', detuneCents: 9, gain: 0.18 },
    ];

    harmonicLayers.forEach((layer) => {
      const osc = ctx.createOscillator();
      const lg = ctx.createGain();
      osc.type = layer.type;
      osc.detune.value = layer.detuneCents;

      const startF = f0 * layer.ratio * 0.935;
      const peakF = f0 * layer.ratio * 1.008;
      const steadyF = f0 * layer.ratio;
      const tailF = f0 * layer.ratio * 0.962;

      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(peakF, now + 0.44);
      osc.frequency.linearRampToValueAtTime(steadyF, now + 1.15);
      osc.frequency.setValueAtTime(steadyF, now + dur - 0.72);
      osc.frequency.exponentialRampToValueAtTime(tailF, now + dur);

      const partialVib = ctx.createGain();
      partialVib.gain.value = layer.ratio;
      vibDepth.connect(partialVib);
      partialVib.connect(osc.frequency);

      lg.gain.value = layer.gain;
      osc.connect(lg);
      lg.connect(preMix);

      osc.start(now);
      osc.stop(now + dur + 0.08);
    });

    if (this.noiseBuffer) {
      const air = ctx.createBufferSource();
      air.buffer = this.noiseBuffer;
      const airBp = ctx.createBiquadFilter();
      airBp.type = 'bandpass';
      airBp.frequency.setValueAtTime(1150, now);
      airBp.frequency.linearRampToValueAtTime(1580, now + 0.45);
      airBp.frequency.linearRampToValueAtTime(1020, now + dur);
      airBp.Q.value = 2.1;

      const airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.0001, now);
      airGain.gain.linearRampToValueAtTime(0.095, now + 0.22);
      airGain.gain.linearRampToValueAtTime(0.048, now + 0.8);
      airGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      air.connect(airBp);
      airBp.connect(airGain);
      airGain.connect(this.bellGain);
      air.start(now, 0, dur + 0.08);
    }

    vibLfo.start(now);
    vibLfo.stop(now + dur + 0.08);
  }

  /**
   * Sacred Damaru (Two-Headed Hourglass Drum): plays `/audio/damaru.mp3` when available,
   * with rhythmic procedural Damaru roll fallback.
   */
  public playDamaru(): void {
    void this.playLocalOrProceduralOneShot('damaru', () => this.playProceduralDamaru());
  }

  private playProceduralDamaru(): void {
    if (!this.ctx || !this.bellGain || this.muted) return;

    const now = this.ctx.currentTime;
    const hitTimes = [0.0, 0.085, 0.165, 0.25, 0.34, 0.43, 0.53, 0.64, 0.77, 0.92];

    hitTimes.forEach((offset, idx) => {
      if (!this.ctx || !this.bellGain) return;
      const t = now + offset;
      const highHead = idx % 2 === 0;
      const startFreq = highHead ? 330 : 255;
      const endFreq = highHead ? 195 : 148;
      const amp = 0.34 * (1 - idx * 0.045);

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.075);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

      osc.connect(g);
      g.connect(this.bellGain);
      osc.start(t);
      osc.stop(t + 0.12);

      if (this.noiseBuffer) {
        const snap = this.ctx.createBufferSource();
        snap.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = highHead ? 1900 : 1450;
        bp.Q.value = 3.0;
        const sg = this.ctx.createGain();
        sg.gain.setValueAtTime(0.0001, t);
        sg.gain.linearRampToValueAtTime(amp * 0.8, t + 0.003);
        sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
        snap.connect(bp);
        bp.connect(sg);
        sg.connect(this.bellGain);
        snap.start(t, Math.random() * 2.0, 0.045);
      }
    });
  }

  // =========================================================================
  // DEVOTIONAL AARTI ENGINE (LOCAL AUDIO FILE + PROCEDURAL SEQUENCER FALLBACK)
  // =========================================================================
  public startAartiMusic(track?: AartiTrackId): void {
    if (this.disposed) return;

    const nextTrack = track ?? this.aartiTrack;
    const trackChanged = nextTrack !== this.aartiTrack;
    this.aartiTrack = nextTrack;

    if (this.aartiPlaying && !trackChanged) {
      // Ensure underlying audio engine is resumed if previously suspended
      void this.ensureContextReady();
      if (this.activeAartiAudio && this.activeAartiAudio.paused && !this.muted) {
        this.syncAartiElementVolume();
        void this.activeAartiAudio.play().catch((err) => {
          this.warnOnce('aarti-resume', 'Aarti playback resume blocked by browser policy.', err);
        });
      }
      return;
    }

    // Clear any stale timers/elements cleanly before starting fresh
    this.stopAartiMusic();
    this.aartiPlaying = true;
    const token = ++this.aartiSessionToken;

    void this.launchAartiSession(nextTrack, token);
  }

  /** Alias for startAartiMusic(). */
  public startAarti(track?: AartiTrackId): void {
    this.startAartiMusic(track);
  }

  /** Alias for stopAartiMusic(). */
  public stopAarti(): void {
    this.stopAartiMusic();
  }

  private computeAartiElementVolume(gainTrim: number): number {
    if (this.muted) return 0;
    const aartiVol = clamp01(this.volumes.aarti, AUDIBLE_MIN_DEFAULTS.aarti);
    const masterVol = clamp01(this.volumes.master, AUDIBLE_MIN_DEFAULTS.master);
    const medMul = this.meditationMode ? 0.45 : 1.0;
    // Keep Aarti warmly audible across the courtyard with gentle distance attenuation
    const spatialMul = Math.max(0.68, this.spatialTempleMul);
    return Math.max(0, Math.min(1, masterVol * aartiVol * medMul * spatialMul * gainTrim));
  }

  private syncAartiElementVolume(): void {
    const el = this.activeAartiAudio;
    if (!el) return;
    el.muted = this.muted;
    el.volume = this.computeAartiElementVolume(this.activeAartiAudioGainTrim);
  }

  private teardownAartiElement(): void {
    const el = this.activeAartiAudio;
    this.activeAartiAudio = null;
    if (!el) return;
    try {
      el.onended = null;
      el.onerror = null;
      el.pause();
      el.currentTime = 0;
      el.removeAttribute('src');
      el.load();
    } catch {
      // Ignore media teardown errors
    }
  }

  private async tryPlayAartiUrl(
    url: string,
    spec: LocalAudioClipSpec,
    token: number
  ): Promise<'playing' | 'missing' | 'blocked' | 'stale'> {
    if (token !== this.aartiSessionToken || !this.aartiPlaying || this.disposed) {
      return 'stale';
    }

    // Quick HEAD/range sanity check so Vite's SPA HTML fallback never triggers a noisy media error
    try {
      const probe = await fetch(url, { method: 'HEAD', cache: 'force-cache' });
      const ct = probe.headers.get('content-type') || '';
      if (!probe.ok || ct.includes('text/html')) {
        return 'missing';
      }
    } catch {
      return 'missing';
    }

    if (token !== this.aartiSessionToken || !this.aartiPlaying || this.disposed) {
      return 'stale';
    }

    const audio = new Audio(url);
    audio.loop = spec.loop ?? true;
    audio.preload = 'auto';
    audio.muted = this.muted;
    audio.volume = this.computeAartiElementVolume(spec.gainTrim);

    let mediaFailed = false;
    audio.onerror = () => {
      mediaFailed = true;
    };

    try {
      await audio.play();
      if (token !== this.aartiSessionToken || !this.aartiPlaying || this.disposed) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        return 'stale';
      }
      if (mediaFailed) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        return 'missing';
      }
      this.activeAartiAudio = audio;
      this.activeAartiAudioGainTrim = spec.gainTrim;
      this.syncAartiElementVolume();
      // Persistent runtime error guard: if streaming audio fails mid-session, fall back seamlessly
      audio.onerror = () => {
        if (token !== this.aartiSessionToken || !this.aartiPlaying || this.disposed) return;
        this.warnOnce(
          `aarti-runtime-err-${url}`,
          `Local Aarti playback interrupted for "${url}"; switching to procedural Aarti melody.`
        );
        this.teardownAartiElement();
        void this.ensureContextReady().then((ctx) => {
          if (ctx && token === this.aartiSessionToken && this.aartiPlaying && !this.disposed) {
            this.startProceduralAartiSequencer(this.aartiTrack, token);
          }
        });
      };
      return 'playing';
    } catch (err) {
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // Ignore cleanup errors
      }
      if (token !== this.aartiSessionToken || !this.aartiPlaying || this.disposed) {
        return 'stale';
      }
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'NotAllowedError') {
        return 'blocked';
      }
      return 'missing';
    }
  }

  private async launchAartiSession(track: AartiTrackId, token: number): Promise<void> {
    // Always make sure WebAudio is also ready for chimes/fallback/bells
    const ctxReadyPromise = this.ensureContextReady();

    const role: LocalAartiAudioRole = track === 'shiv' ? 'aarti-shiv' : 'aarti-jagdish';
    const spec = LOCAL_AUDIO_CONFIG[role];

    if (!this.failedRoles.has(role)) {
      let result = await this.tryPlayAartiUrl(spec.url, spec, token);
      if (result === 'stale') return;

      if (result === 'missing' && spec.fallbackUrl) {
        result = await this.tryPlayAartiUrl(spec.fallbackUrl, spec, token);
        if (result === 'stale') return;
      }

      if (result === 'playing') {
        this.roleSources.set(role, 'local');
        void ctxReadyPromise;
        return;
      }

      if (result === 'blocked') {
        this.warnOnce(
          `aarti-blocked-${role}`,
          `Browser autoplay blocked "${spec.url}"; falling back to WebAudio synthesis.`
        );
      } else if (result === 'missing') {
        this.failedRoles.add(role);
        this.roleSources.set(role, 'procedural');
        if (role === 'aarti-shiv') {
          this.warnOnce(
            `missing-${role}`,
            `Local Aarti file "${spec.url}" unavailable; using procedural Aarti melody.`
          );
        }
      }
    } else {
      this.roleSources.set(role, 'procedural');
    }

    const ctx = await ctxReadyPromise;
    if (!ctx || !this.aartiGain) return;
    if (token !== this.aartiSessionToken || !this.aartiPlaying || this.disposed) return;

    this.roleSources.set(role, 'procedural');
    this.startProceduralAartiSequencer(track, token);
  }

  private startProceduralAartiSequencer(track: AartiTrackId, token: number): void {
    if (!this.ctx || !this.aartiGain) return;
    if (token !== this.aartiSessionToken || !this.aartiPlaying || this.disposed) return;

    this.stopProceduralAartiNodes();

    this.aartiNoteIndex = 0;
    this.aartiBeatStep = 0;

    const now = this.ctx.currentTime + 0.05;
    this.aartiNextNoteTime = now;
    this.aartiNextBeatTime = now;

    this.startAartiSaPaPad(track);
    this.scheduleAartiAhead();
    this.aartiTimerId = window.setInterval(() => {
      if (token !== this.aartiSessionToken || !this.aartiPlaying) {
        if (this.aartiTimerId !== null) {
          window.clearInterval(this.aartiTimerId);
          this.aartiTimerId = null;
        }
        return;
      }
      this.scheduleAartiAhead();
    }, 85);
  }

  private stopProceduralAartiNodes(): void {
    if (this.aartiTimerId !== null) {
      window.clearInterval(this.aartiTimerId);
      this.aartiTimerId = null;
    }
    if (this.aartiPadGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.aartiPadGain.gain.cancelScheduledValues(now);
        this.aartiPadGain.gain.setValueAtTime(
          Math.max(0.0001, this.aartiPadGain.gain.value),
          now
        );
        this.aartiPadGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      } catch {
        // Ignore already-closed context
      }
    }
    const oldOscs = this.aartiPadOscs;
    this.aartiPadOscs = [];
    this.aartiPadGain = null;
    if (oldOscs.length > 0) {
      window.setTimeout(() => {
        oldOscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // Already stopped
          }
        });
      }, 220);
    }
  }

  public stopAartiMusic(): void {
    this.aartiPlaying = false;
    this.aartiSessionToken += 1;
    this.teardownAartiElement();
    this.stopProceduralAartiNodes();
  }

  public isAartiPlaying(): boolean {
    return this.aartiPlaying;
  }

  public setAartiTrack(track: AartiTrackId): void {
    const changed = track !== this.aartiTrack;
    this.aartiTrack = track;
    if (this.aartiPlaying && changed) {
      this.startAartiMusic(track);
    }
  }

  private async headProbeUrl(url: string): Promise<boolean> {
    try {
      const res = await fetch(url, { method: 'HEAD', cache: 'force-cache' });
      const ct = res.headers.get('content-type') || '';
      return res.ok && !ct.includes('text/html');
    } catch {
      return false;
    }
  }

  private resolveOneShotSource(role: 'bell' | 'shankh'): AudioSourceMode {
    if (this.decodedBuffers.has(role)) return 'local';
    if (this.failedRoles.has(role)) return 'procedural';
    return this.roleSources.get(role) ?? 'unknown';
  }

  private resolveAartiSource(track: AartiTrackId): AudioSourceMode {
    const role: LocalAartiAudioRole = track === 'shiv' ? 'aarti-shiv' : 'aarti-jagdish';
    if (this.failedRoles.has(role)) return 'procedural';
    return this.roleSources.get(role) ?? 'unknown';
  }

  public getDiagnostics(track?: AartiTrackId): AudioDiagnosticsSnapshot {
    const activeTrack = track ?? this.aartiTrack;
    const aartiRole: LocalAartiAudioRole =
      activeTrack === 'shiv' ? 'aarti-shiv' : 'aarti-jagdish';
    return {
      bell: {
        role: 'bell',
        source: this.resolveOneShotSource('bell'),
        fileUrl: LOCAL_AUDIO_CONFIG.bell.url,
      },
      shankh: {
        role: 'shankh',
        source: this.resolveOneShotSource('shankh'),
        fileUrl: LOCAL_AUDIO_CONFIG.shankh.url,
      },
      aarti: {
        role: 'aarti',
        source: this.resolveAartiSource(activeTrack),
        fileUrl: LOCAL_AUDIO_CONFIG[aartiRole].url,
      },
      aartiTrack: activeTrack,
      contextState: this.ctx ? this.ctx.state : 'uninitialized',
    };
  }

  private async probeOneShotRole(role: 'bell' | 'shankh'): Promise<AudioSourceMode> {
    if (this.decodedBuffers.has(role)) {
      this.roleSources.set(role, 'local');
      return 'local';
    }
    if (this.failedRoles.has(role)) {
      this.roleSources.set(role, 'procedural');
      return 'procedural';
    }
    const existing = this.oneShotProbeInflight.get(role);
    if (existing) return existing;

    const spec = LOCAL_AUDIO_CONFIG[role];
    const task = (async (): Promise<AudioSourceMode> => {
      let ok = await this.headProbeUrl(spec.url);
      if (!ok && spec.fallbackUrl) {
        ok = await this.headProbeUrl(spec.fallbackUrl);
      }
      const mode: AudioSourceMode = ok ? 'local' : 'procedural';
      this.roleSources.set(role, mode);
      if (!ok) this.failedRoles.add(role);
      return mode;
    })().finally(() => {
      this.oneShotProbeInflight.delete(role);
    });
    this.oneShotProbeInflight.set(role, task);
    return task;
  }

  private async probeAartiRole(role: LocalAartiAudioRole): Promise<AudioSourceMode> {
    if (this.failedRoles.has(role)) {
      this.roleSources.set(role, 'procedural');
      return 'procedural';
    }
    const existing = this.aartiProbeInflight.get(role);
    if (existing) return existing;

    const spec = LOCAL_AUDIO_CONFIG[role];
    const task = (async (): Promise<AudioSourceMode> => {
      let ok = await this.headProbeUrl(spec.url);
      if (!ok && spec.fallbackUrl) {
        ok = await this.headProbeUrl(spec.fallbackUrl);
      }
      const mode: AudioSourceMode = ok ? 'local' : 'procedural';
      this.roleSources.set(role, mode);
      if (!ok) this.failedRoles.add(role);
      return mode;
    })().finally(() => {
      this.aartiProbeInflight.delete(role);
    });
    this.aartiProbeInflight.set(role, task);
    return task;
  }

  public async probeDiagnostics(track?: AartiTrackId): Promise<AudioDiagnosticsSnapshot> {
    const activeTrack = track ?? this.aartiTrack;
    const aartiRole: LocalAartiAudioRole =
      activeTrack === 'shiv' ? 'aarti-shiv' : 'aarti-jagdish';
    await Promise.all([
      this.probeOneShotRole('bell'),
      this.probeOneShotRole('shankh'),
      this.probeAartiRole(aartiRole),
    ]);
    return this.getDiagnostics(activeTrack);
  }

  private startAartiSaPaPad(track: AartiTrackId): void {
    if (!this.ctx || !this.aartiGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const sa = track === 'jagdish' ? 130.81 : 146.83; // C3 or D3
    const pa = sa * 1.5;

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.linearRampToValueAtTime(0.16, now + 0.75);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;

    padGain.connect(lp);
    lp.connect(this.aartiGain);

    const oscSa = ctx.createOscillator();
    oscSa.type = 'triangle';
    oscSa.frequency.value = sa;
    const gSa = ctx.createGain();
    gSa.gain.value = 0.65;
    oscSa.connect(gSa);
    gSa.connect(padGain);

    const oscPa = ctx.createOscillator();
    oscPa.type = 'sine';
    oscPa.frequency.value = pa;
    const gPa = ctx.createGain();
    gPa.gain.value = 0.44;
    oscPa.connect(gPa);
    gPa.connect(padGain);

    oscSa.start(now);
    oscPa.start(now);
    this.aartiPadOscs = [oscSa, oscPa];
    this.aartiPadGain = padGain;
  }

  private scheduleAartiAhead(): void {
    if (!this.aartiPlaying || !this.ctx || !this.aartiGain) return;
    const ctx = this.ctx;
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;
    // Prevent note-burst catch-up if tab was backgrounded or context resumed late
    if (this.aartiNextNoteTime < now - 0.15) {
      this.aartiNextNoteTime = now + 0.04;
    }
    if (this.aartiNextBeatTime < now - 0.15) {
      this.aartiNextBeatTime = now + 0.04;
    }

    const lookaheadSec = 0.28;
    const melody =
      this.aartiTrack === 'jagdish' ? JAGDISH_AARTI_MELODY : SHIV_AARTI_MELODY;
    const beatSec = this.aartiTrack === 'jagdish' ? 60 / 92 : 60 / 82;

    while (this.aartiNextNoteTime < now + lookaheadSec) {
      const note = melody[this.aartiNoteIndex];
      const durSec = note.beats * beatSec;

      if (!this.muted && note.freq > 0) {
        this.triggerHarmoniumNote(note.freq, this.aartiNextNoteTime, durSec);
        if (note.chime) {
          this.triggerSoftAartiChime(note.freq * 2, this.aartiNextNoteTime);
        }
      }

      this.aartiNextNoteTime += durSec;
      this.aartiNoteIndex = (this.aartiNoteIndex + 1) % melody.length;
    }

    while (this.aartiNextBeatTime < now + lookaheadSec) {
      if (!this.muted) {
        const accent = this.aartiBeatStep % 4 === 0;
        const softOff = this.aartiBeatStep % 2 === 1;
        this.triggerManjiraTick(this.aartiNextBeatTime, accent ? 1.0 : softOff ? 0.58 : 0.8);
      }
      this.aartiNextBeatTime += beatSec * 0.5;
      this.aartiBeatStep = (this.aartiBeatStep + 1) % 8;
    }
  }

  private triggerHarmoniumNote(freq: number, startTime: number, durSec: number): void {
    if (!this.ctx || !this.aartiGain) return;
    const ctx = this.ctx;
    const release = Math.min(0.18, durSec * 0.25);
    const holdEnd = Math.max(startTime + 0.06, startTime + durSec - 0.03);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1380;
    lp.Q.value = 0.85;

    const peak = ctx.createBiquadFilter();
    peak.type = 'peaking';
    peak.frequency.value = 640;
    peak.Q.value = 1.4;
    peak.gain.value = 3.8;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.36, startTime + 0.04);
    env.gain.setValueAtTime(0.32, holdEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, holdEnd + release);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc1.detune.value = -5.5;

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, startTime);
    osc2.detune.value = 5.5;

    const oscOct = ctx.createOscillator();
    oscOct.type = 'sine';
    oscOct.frequency.setValueAtTime(freq * 2.0, startTime);

    const g1 = ctx.createGain();
    g1.gain.value = 0.48;
    const g2 = ctx.createGain();
    g2.gain.value = 0.65;
    const gOct = ctx.createGain();
    gOct.gain.value = 0.18;

    osc1.connect(g1);
    osc2.connect(g2);
    oscOct.connect(gOct);
    g1.connect(peak);
    g2.connect(peak);
    gOct.connect(peak);
    peak.connect(lp);
    lp.connect(env);
    env.connect(this.aartiGain);

    osc1.start(startTime);
    osc2.start(startTime);
    oscOct.start(startTime);
    const stopAt = holdEnd + release + 0.04;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    oscOct.stop(stopAt);
  }

  private triggerSoftAartiChime(freq: number, startTime: number): void {
    if (!this.ctx || !this.aartiGain) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(0.13, startTime + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.15);

    osc.connect(g);
    g.connect(this.aartiGain);
    osc.start(startTime);
    osc.stop(startTime + 1.2);
  }

  private triggerManjiraTick(startTime: number, velocity: number): void {
    if (!this.ctx || !this.aartiGain) return;
    const ctx = this.ctx;
    const partials: Array<[number, number]> = [
      [3480, 0.058 * velocity],
      [4890, 0.042 * velocity],
      [6320, 0.024 * velocity],
    ];
    partials.forEach(([freq, amp]) => {
      if (!this.ctx || !this.aartiGain) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(amp, startTime + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.095);

      osc.connect(g);
      g.connect(this.aartiGain);
      osc.start(startTime);
      osc.stop(startTime + 0.11);
    });
  }

  public playStonePlace(balanced: boolean): void {
    if (this.muted) return;
    void this.ensureContextReady().then((ctx) => {
      if (!ctx || !this.bellGain || this.muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(balanced ? 420 : 190, now);
      osc.frequency.exponentialRampToValueAtTime(balanced ? 260 : 95, now + 0.12);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g);
      g.connect(this.bellGain);
      osc.start(now);
      osc.stop(now + 0.18);
    });
  }

  public playDiscoveryChime(): void {
    if (this.muted) return;
    void this.ensureContextReady().then((ctx) => {
      if (!ctx || !this.bellGain || this.muted) return;
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99];
      freqs.forEach((f, idx) => {
        if (!this.ctx || !this.bellGain) return;
        const t = now + idx * 0.09;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.13, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
        osc.connect(g);
        g.connect(this.bellGain);
        osc.start(t);
        osc.stop(t + 1.35);
      });
    });
  }

  public playSoftBreathCue(phase: 'inhale' | 'hold' | 'exhale'): void {
    if (this.muted) return;
    void this.ensureContextReady().then((ctx) => {
      if (!ctx || !this.bellGain || this.muted) return;
      const now = ctx.currentTime;
      const freq = phase === 'inhale' ? 432 : phase === 'hold' ? 540 : 324;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      osc.connect(g);
      g.connect(this.bellGain);
      osc.start(now);
      osc.stop(now + 1.45);
    });
  }

  public playCollectibleChime(): void {
    if (this.muted) return;
    void this.ensureContextReady().then((ctx) => {
      if (!ctx || !this.bellGain || this.muted) return;
      const now = ctx.currentTime;
      const freqs = [587.33, 880.0];
      freqs.forEach((f, idx) => {
        if (!this.ctx || !this.bellGain) return;
        const t = now + idx * 0.065;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
        osc.connect(g);
        g.connect(this.bellGain);
        osc.start(t);
        osc.stop(t + 0.8);
      });
    });
  }

  public playDiyaLightSound(): void {
    if (this.muted) return;
    void this.ensureContextReady().then((ctx) => {
      if (!ctx || !this.bellGain || this.muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.28);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.13, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(g);
      g.connect(this.bellGain);
      osc.start(now);
      osc.stop(now + 0.7);
    });
  }

  public playWaterDiyaSplash(): void {
    if (this.muted) return;
    void this.ensureContextReady().then((ctx) => {
      if (!ctx || !this.bellGain || this.muted) return;
      const now = ctx.currentTime;

      const drop = ctx.createOscillator();
      const dropGain = ctx.createGain();
      drop.type = 'sine';
      drop.frequency.setValueAtTime(640, now);
      drop.frequency.exponentialRampToValueAtTime(1180, now + 0.075);
      dropGain.gain.setValueAtTime(0.0001, now);
      dropGain.gain.linearRampToValueAtTime(0.15, now + 0.012);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      drop.connect(dropGain);
      dropGain.connect(this.bellGain);
      drop.start(now);
      drop.stop(now + 0.18);

      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(528, now + 0.04);
      chimeGain.gain.setValueAtTime(0.0001, now + 0.04);
      chimeGain.gain.linearRampToValueAtTime(0.1, now + 0.09);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      chime.connect(chimeGain);
      chimeGain.connect(this.bellGain);
      chime.start(now + 0.04);
      chime.stop(now + 1.0);
    });
  }

  /**
   * Serene sacred Havan Kund ritual audio cue: warm resonant Vedic fifth/octave chime
   * paired with soft flickering wood-ember crackle shimmer.
   */
  public playHavanCue(): void {
    if (this.muted) return;
    void this.ensureContextReady().then((ctx) => {
      if (!ctx || !this.bellGain || this.muted) return;
      const now = ctx.currentTime;

      // Warm Vedic chant-inspired harmonic triad (Sa - Pa - Sa: 261.63, 392.0, 523.25 Hz)
      const tones: Array<[number, number, number]> = [
        [261.63, 0.0, 0.14],
        [392.0, 0.14, 0.11],
        [523.25, 0.28, 0.095],
      ];
      tones.forEach(([freq, delay, amp]) => {
        if (!this.ctx || !this.bellGain) return;
        const t = now + delay;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1450;

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);

        osc.connect(lp);
        lp.connect(g);
        g.connect(this.bellGain);
        osc.start(t);
        osc.stop(t + 2.15);
      });

      // Soft warm sacred fire crackle shimmer using existing pink noise buffer
      if (this.noiseBuffer) {
        for (let i = 0; i < 4; i++) {
          const t = now + 0.08 + i * 0.24 + Math.random() * 0.08;
          const src = ctx.createBufferSource();
          src.buffer = this.noiseBuffer;

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1800 + i * 380;
          bp.Q.value = 3.2;

          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.0001, t);
          ng.gain.linearRampToValueAtTime(0.045, t + 0.015);
          ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

          src.connect(bp);
          bp.connect(ng);
          ng.connect(this.bellGain);
          src.start(t, Math.random() * 2.0, 0.12);
        }
      }
    });
  }

  /**
   * Distance-attenuated Himalayan spatial soundscape.
   */
  public updateSpatialMix(playerX: number, playerZ: number, season: SeasonType): void {
    this.season = season;

    const distStream = Math.abs(playerX - streamCenterX(playerZ));
    const distKund = Math.hypot(playerX - 2.6, playerZ - 12.6);
    const distTemple = Math.hypot(playerX + 4.0, playerZ + 4.5);
    const inMainHall = Math.abs(playerX + 4.0) < 5.9 && playerZ < 4.2 && playerZ > -13.6;
    const inRightHall = Math.abs(playerX - 10.2) < 3.6 && Math.abs(playerZ - 0.4) < 3.5;
    const inShelteredHall = inMainHall || inRightHall;

    const sRaw = Math.max(0, Math.min(1, 1 - distStream / 28));
    const sCurve = sRaw * sRaw * (3 - 2 * sRaw);
    const kRaw = Math.max(0, Math.min(1, 1 - distKund / 11));
    const kCurve = kRaw * kRaw * (3 - 2 * kRaw);
    const monsoonMul = season === 'monsoon' ? 1.38 : season === 'winter' ? 0.85 : 1.0;

    this.spatialStreamGain = Math.min(
      0.44,
      (0.045 + sCurve * 0.29 + kCurve * 0.14) * monsoonMul
    );

    this.spatialWindMul = inShelteredHall
      ? 0.34
      : 0.84 + Math.min(0.28, distTemple / 115);

    // Keep temple bells & Aarti clearly audible even in outer trails (floor at 0.72)
    const templeFalloff = Math.min(1, Math.max(0, (distTemple - 14) / 56));
    this.spatialTempleMul = 1.0 - templeFalloff * 0.28;

    this.applyVolumes(false);
  }

  public setTempleActivitySoundscape(phase: TempleActivityPhase): void {
    this.templeActivity = phase;
    this.applyVolumes(false);
  }

  public playTempleActivityCue(phase: TempleActivityPhase): void {
    if (!this.ctx || !this.bellGain || this.muted || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (phase === 'morning-abhishek') {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(292, now);
      osc.frequency.exponentialRampToValueAtTime(306, now + 0.55);
      osc.frequency.linearRampToValueAtTime(302, now + 2.2);
      osc2.frequency.setValueAtTime(584, now);
      osc2.frequency.exponentialRampToValueAtTime(612, now + 0.55);
      lp.type = 'lowpass';
      lp.frequency.value = 920;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.7);
      osc.connect(lp);
      osc2.connect(lp);
      lp.connect(g);
      g.connect(this.bellGain);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 2.8);
      osc2.stop(now + 2.8);
      this.playDiscoveryChime();
    } else if (phase === 'afternoon-bhog') {
      [392.0, 523.25].forEach((freq, idx) => {
        const t = now + idx * 0.42;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        osc.connect(g);
        g.connect(this.bellGain!);
        osc.start(t);
        osc.stop(t + 2.5);
      });
    } else if (phase === 'evening-aarti') {
      this.ringTempleBell();
      this.triggerManjiraTick(now + 0.35, 0.7);
      this.triggerManjiraTick(now + 0.7, 0.55);
    } else {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(261.63, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
      osc.connect(g);
      g.connect(this.bellGain);
      osc.start(now);
      osc.stop(now + 3.1);
    }
  }

  public setMeditationMix(active: boolean): void {
    this.meditationMode = active;
    this.applyVolumes(false);
  }

  /**
   * Explicitly toggles mute state, restoring audible master/bell/aarti defaults
   * if any were unexpectedly 0 when unmuting.
   */
  public setMuted(muted: boolean): void {
    const wasMuted = this.muted;
    this.muted = Boolean(muted);

    if (wasMuted && !this.muted) {
      if (this.volumes.master <= 0.01) this.volumes.master = AUDIBLE_MIN_DEFAULTS.master;
      if (this.volumes.bell <= 0.01) this.volumes.bell = AUDIBLE_MIN_DEFAULTS.bell;
      if (this.volumes.aarti <= 0.01) this.volumes.aarti = AUDIBLE_MIN_DEFAULTS.aarti;
      void this.ensureContextReady();
      if (this.aartiPlaying && this.activeAartiAudio && this.activeAartiAudio.paused) {
        this.syncAartiElementVolume();
        void this.activeAartiAudio.play().catch(() => {});
      }
    }

    this.applyVolumes(false);
  }

  public setSettings(
    volumes: AudioVolumes,
    muted: boolean,
    droneEnabled: boolean,
    timeOfDay: TimeOfDay,
    weather: WeatherType = 'clear'
  ): void {
    const wasMuted = this.muted;
    const nextMuted = Boolean(muted);

    this.volumes = {
      master: clamp01(volumes.master, AUDIBLE_MIN_DEFAULTS.master),
      ambient: clamp01(volumes.ambient, AUDIBLE_MIN_DEFAULTS.ambient),
      bell: clamp01(volumes.bell, AUDIBLE_MIN_DEFAULTS.bell),
      drone: clamp01(volumes.drone, AUDIBLE_MIN_DEFAULTS.drone),
      aarti: clamp01(volumes.aarti, AUDIBLE_MIN_DEFAULTS.aarti),
    };

    this.muted = nextMuted;
    this.droneEnabled = Boolean(droneEnabled);
    this.timeOfDay = timeOfDay;
    this.weather = weather;

    if (wasMuted && !nextMuted) {
      if (this.volumes.master <= 0.01) this.volumes.master = AUDIBLE_MIN_DEFAULTS.master;
      if (this.volumes.bell <= 0.01) this.volumes.bell = AUDIBLE_MIN_DEFAULTS.bell;
      if (this.volumes.aarti <= 0.01) this.volumes.aarti = AUDIBLE_MIN_DEFAULTS.aarti;
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      if (this.aartiPlaying && this.activeAartiAudio && this.activeAartiAudio.paused) {
        this.syncAartiElementVolume();
        void this.activeAartiAudio.play().catch(() => {});
      }
    }

    this.applyVolumes(false);
  }

  private smoothGain(param: AudioParam, target: number, tau: number, immediate: boolean): void {
    if (!this.ctx) return;
    const clamped = Math.max(0, Math.min(1.5, Number.isFinite(target) ? target : 0));
    const now = this.ctx.currentTime;
    try {
      param.cancelScheduledValues(now);
      if (immediate || this.ctx.state !== 'running') {
        param.setValueAtTime(clamped, now);
      } else {
        param.setTargetAtTime(clamped, now, tau);
      }
    } catch {
      param.value = clamped;
    }
  }

  private applyVolumes(immediate = false): void {
    this.syncAartiElementVolume();

    if (
      !this.ctx ||
      !this.masterGain ||
      !this.ambientGain ||
      !this.bellGain ||
      !this.aartiGain ||
      !this.droneGain ||
      !this.rainGain ||
      !this.streamGain
    ) {
      return;
    }

    const masterTarget = this.muted ? 0 : this.volumes.master;
    this.smoothGain(this.masterGain.gain, masterTarget, 0.05, immediate);

    const ambientTarget = this.meditationMode
      ? Math.min(1, this.volumes.ambient * 1.25)
      : this.volumes.ambient;
    this.smoothGain(this.ambientGain.gain, ambientTarget, 0.2, immediate);

    const activityWindMul =
      this.templeActivity === 'morning-abhishek'
        ? 1.08
        : this.templeActivity === 'evening-aarti'
          ? 0.88
          : this.templeActivity === 'night-shayan'
            ? 0.76
            : 1.0;
    if (this.windGain) {
      this.smoothGain(
        this.windGain.gain,
        0.42 * this.spatialWindMul * activityWindMul,
        0.35,
        immediate
      );
    }

    if (this.reverbSendGain) {
      const targetReverb =
        this.templeActivity === 'evening-aarti'
          ? 0.42
          : this.templeActivity === 'morning-abhishek'
            ? 0.36
            : 0.32;
      this.smoothGain(this.reverbSendGain.gain, targetReverb, 0.4, immediate);
    }

    this.smoothGain(
      this.bellGain.gain,
      this.volumes.bell * this.spatialTempleMul,
      0.1,
      immediate
    );

    const aartiVol = clamp01(this.volumes.aarti, AUDIBLE_MIN_DEFAULTS.aarti);
    this.smoothGain(
      this.aartiGain.gain,
      (this.meditationMode ? aartiVol * 0.45 : aartiVol) * this.spatialTempleMul,
      0.15,
      immediate
    );

    const activityDroneFloor =
      this.templeActivity === 'evening-aarti' || this.templeActivity === 'morning-abhishek'
        ? 0.12
        : 0;
    const droneTarget =
      this.droneEnabled || this.meditationMode
        ? Math.max(this.volumes.drone, 0.26)
        : activityDroneFloor * this.volumes.ambient;
    this.smoothGain(this.droneGain.gain, droneTarget, 0.5, immediate);

    const rainTarget =
      this.weather === 'drizzle' ? (this.season === 'monsoon' ? 0.38 : 0.32) : 0.0;
    this.smoothGain(this.rainGain.gain, rainTarget, 0.35, immediate);

    this.smoothGain(
      this.streamGain.gain,
      this.meditationMode ? Math.max(0.28, this.spatialStreamGain) : this.spatialStreamGain,
      0.3,
      immediate
    );
  }

  public dispose(): void {
    this.disposed = true;
    this.detachGestureUnlockListeners();
    this.stopAartiMusic();

    if (this.birdTimerId !== null) {
      window.clearTimeout(this.birdTimerId);
      this.birdTimerId = null;
    }

    this.activeOneShots.forEach((handle) => {
      try {
        handle.source.stop();
        handle.source.disconnect();
        handle.gain.disconnect();
      } catch {
        // Ignore already stopped sources
      }
    });
    this.activeOneShots.clear();
    this.activeMonophonicByRole.clear();
    this.decodedBuffers.clear();
    this.loadingBuffers.clear();

    try {
      this.windSource?.stop();
      this.windLfo?.stop();
      this.rainSource?.stop();
      this.streamSource?.stop();
      this.droneOscs.forEach((o) => o.stop());
    } catch {
      // Ignore already stopped nodes
    }

    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }

    this.masterGain = null;
    this.ambientGain = null;
    this.bellGain = null;
    this.aartiGain = null;
    this.reverbSendGain = null;
    this.aartiReverbSendGain = null;
    this.reverbConvolver = null;
    this.droneGain = null;
    this.rainGain = null;
    this.streamGain = null;
    this.windGain = null;
    this.initialized = false;
  }
}

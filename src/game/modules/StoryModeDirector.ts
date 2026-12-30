import * as THREE from 'three';
import { STORY_CHAPTERS } from '../../data/storyChapters';
import { StoryChapter } from '../../data/upgradeTypes';

const _start = new THREE.Vector3();
const _end = new THREE.Vector3();
const _desiredPos = new THREE.Vector3();
const _desiredLook = new THREE.Vector3();

/**
 * Independent Cinematic Story Mode director that smoothly glides the shared camera
 * along each chapter's curated framing path without creating a duplicate render loop.
 */
export class StoryModeDirector {
  private active = false;
  private paused = false;
  private chapterIndex = 0;
  private chapterElapsed = 0;

  private readonly smoothPos = new THREE.Vector3();
  private readonly smoothLook = new THREE.Vector3();
  private initialized = false;

  public start(
    chapterIdx = 0,
    currentPos?: THREE.Vector3,
    currentLook?: THREE.Vector3
  ): StoryChapter {
    this.active = true;
    this.paused = false;
    this.chapterIndex = THREE.MathUtils.clamp(chapterIdx, 0, STORY_CHAPTERS.length - 1);
    this.chapterElapsed = 0;
    if (currentPos && currentLook) {
      this.smoothPos.copy(currentPos);
      this.smoothLook.copy(currentLook);
      this.initialized = true;
    } else {
      this.initialized = false;
    }
    return STORY_CHAPTERS[this.chapterIndex];
  }

  public stop(): void {
    this.active = false;
    this.paused = false;
    this.initialized = false;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public isActive(): boolean {
    return this.active;
  }

  public getChapterIndex(): number {
    return this.chapterIndex;
  }

  public getCurrentChapter(): StoryChapter {
    return STORY_CHAPTERS[this.chapterIndex];
  }

  public getProgress(): number {
    const ch = STORY_CHAPTERS[this.chapterIndex];
    return THREE.MathUtils.clamp(this.chapterElapsed / ch.durationSec, 0, 1);
  }

  public goToChapter(index: number): StoryChapter {
    this.chapterIndex = THREE.MathUtils.clamp(index, 0, STORY_CHAPTERS.length - 1);
    this.chapterElapsed = 0;
    return STORY_CHAPTERS[this.chapterIndex];
  }

  public update(
    dt: number,
    camera: THREE.PerspectiveCamera,
    outCamPos: THREE.Vector3,
    outLookAt: THREE.Vector3
  ): { chapterCompleted: boolean; chapterId: string } {
    const ch = STORY_CHAPTERS[this.chapterIndex];
    if (!this.active) {
      return { chapterCompleted: false, chapterId: ch.id };
    }

    let chapterCompleted = false;
    if (!this.paused) {
      const prev = this.chapterElapsed;
      this.chapterElapsed = Math.min(ch.durationSec, this.chapterElapsed + dt);
      if (prev < ch.durationSec && this.chapterElapsed >= ch.durationSec) {
        chapterCompleted = true;
      }
    }

    const rawT = THREE.MathUtils.clamp(this.chapterElapsed / ch.durationSec, 0, 1);
    const ease = rawT * rawT * (3 - 2 * rawT);

    _start.set(ch.cameraStart[0], ch.cameraStart[1], ch.cameraStart[2]);
    _end.set(ch.cameraEnd[0], ch.cameraEnd[1], ch.cameraEnd[2]);
    _desiredPos.lerpVectors(_start, _end, ease);
    // Subtle organic handheld breathing sway
    _desiredPos.y += Math.sin(this.chapterElapsed * 0.55) * 0.12;
    _desiredLook.set(ch.lookAt[0], ch.lookAt[1], ch.lookAt[2]);

    if (!this.initialized) {
      this.smoothPos.copy(_desiredPos);
      this.smoothLook.copy(_desiredLook);
      this.initialized = true;
    } else {
      const alpha = 1 - Math.exp(-3.2 * dt);
      this.smoothPos.lerp(_desiredPos, alpha);
      this.smoothLook.lerp(_desiredLook, alpha);
    }

    outCamPos.copy(this.smoothPos);
    outLookAt.copy(this.smoothLook);
    camera.position.copy(this.smoothPos);
    camera.lookAt(this.smoothLook);

    return { chapterCompleted, chapterId: ch.id };
  }
}

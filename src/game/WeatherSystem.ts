import * as THREE from 'three';
import { ResolvedQuality, WeatherType } from '../data/types';
import { createPrng } from './prng';

/**
 * Dynamic Himalayan weather system supporting Clear, Himalayan Mist,
 * Light Mountain Drizzle (rain streaks), and Gentle Winter Snowfall.
 * Adapts particle density to Low / Balanced / High quality presets.
 */
export class WeatherSystem {
  public readonly group = new THREE.Group();

  private weather: WeatherType = 'clear';
  private activeCount = 520;
  private readonly maxParticles = 960;

  private readonly rainLines: THREE.LineSegments;
  private readonly rainPositions: Float32Array;
  private readonly rainSpeeds: Float32Array;
  private readonly rainMat: THREE.LineBasicMaterial;

  private readonly snowPoints: THREE.Points;
  private readonly snowPositions: Float32Array;
  private readonly snowPhases: Float32Array;
  private readonly snowMat: THREE.PointsMaterial;
  private readonly snowTex: THREE.CanvasTexture;

  private readonly mistPoints: THREE.Points;
  private readonly mistPositions: Float32Array;
  private readonly mistPhases: Float32Array;
  private readonly mistMat: THREE.PointsMaterial;

  constructor() {
    const rand = createPrng(61904);

    // Soft circular particle texture for snow & mist wisps
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.5, 'rgba(240,248,255,0.65)');
    grad.addColorStop(1, 'rgba(240,248,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    this.snowTex = new THREE.CanvasTexture(canvas);
    this.snowTex.colorSpace = THREE.SRGBColorSpace;

    // 1. Light Mountain Drizzle (rain streaks)
    this.rainPositions = new Float32Array(this.maxParticles * 6);
    this.rainSpeeds = new Float32Array(this.maxParticles);
    for (let i = 0; i < this.maxParticles; i++) {
      const rx = (rand() - 0.5) * 44;
      const ry = rand() * 24;
      const rz = (rand() - 0.5) * 44;
      this.rainPositions[i * 6] = rx;
      this.rainPositions[i * 6 + 1] = ry;
      this.rainPositions[i * 6 + 2] = rz;
      this.rainPositions[i * 6 + 3] = rx - 0.08;
      this.rainPositions[i * 6 + 4] = ry - 0.65;
      this.rainPositions[i * 6 + 5] = rz;
      this.rainSpeeds[i] = 15 + rand() * 8;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    rainGeo.setDrawRange(0, this.activeCount * 2);

    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xcbe0ee,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, this.rainMat);
    this.rainLines.frustumCulled = false;
    this.rainLines.visible = false;
    this.group.add(this.rainLines);

    // 2. Gentle Winter Snowfall
    this.snowPositions = new Float32Array(this.maxParticles * 3);
    this.snowPhases = new Float32Array(this.maxParticles);
    for (let i = 0; i < this.maxParticles; i++) {
      this.snowPositions[i * 3] = (rand() - 0.5) * 48;
      this.snowPositions[i * 3 + 1] = rand() * 24;
      this.snowPositions[i * 3 + 2] = (rand() - 0.5) * 48;
      this.snowPhases[i] = rand() * Math.PI * 2;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPositions, 3));
    snowGeo.setDrawRange(0, this.activeCount);

    this.snowMat = new THREE.PointsMaterial({
      map: this.snowTex,
      color: 0xf7fbff,
      size: 0.36,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.snowPoints = new THREE.Points(snowGeo, this.snowMat);
    this.snowPoints.frustumCulled = false;
    this.snowPoints.visible = false;
    this.group.add(this.snowPoints);

    // 3. Soft Drifting Valley Mist Wisps (visible in Himalayan Mist mode)
    const mistCount = 120;
    this.mistPositions = new Float32Array(mistCount * 3);
    this.mistPhases = new Float32Array(mistCount);
    for (let i = 0; i < mistCount; i++) {
      this.mistPositions[i * 3] = (rand() - 0.5) * 76;
      this.mistPositions[i * 3 + 1] = 1.2 + rand() * 6.0;
      this.mistPositions[i * 3 + 2] = (rand() - 0.5) * 76;
      this.mistPhases[i] = rand() * Math.PI * 2;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(this.mistPositions, 3));

    this.mistMat = new THREE.PointsMaterial({
      map: this.snowTex,
      color: 0xe6edf2,
      size: 9.5,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    this.mistPoints = new THREE.Points(mistGeo, this.mistMat);
    this.mistPoints.frustumCulled = false;
    this.mistPoints.visible = false;
    this.group.add(this.mistPoints);
  }

  public setWeather(weather: WeatherType): void {
    this.weather = weather;
    this.rainLines.visible = weather === 'drizzle';
    this.snowPoints.visible = weather === 'snow';
    this.mistPoints.visible = weather === 'mist';
  }

  public setQuality(quality: ResolvedQuality): void {
    this.activeCount = quality === 'low' ? 240 : quality === 'balanced' ? 540 : this.maxParticles;
    this.rainLines.geometry.setDrawRange(0, this.activeCount * 2);
    this.snowPoints.geometry.setDrawRange(0, this.activeCount);
  }

  /**
   * Fog multiplier applied on top of Time-of-Day base fog density.
   */
  public getFogDensityMultiplier(): number {
    switch (this.weather) {
      case 'mist':
        return 3.1;
      case 'drizzle':
        return 1.75;
      case 'snow':
        return 2.0;
      default:
        return 1.0;
    }
  }

  public update(dt: number, elapsed: number, centerPos: THREE.Vector3): void {
    if (this.weather === 'drizzle') {
      const posAttr = this.rainLines.geometry.attributes.position as THREE.BufferAttribute;
      const cx = centerPos.x;
      const cz = centerPos.z;
      const halfSpan = 22;

      for (let i = 0; i < this.activeCount; i++) {
        const idx = i * 6;
        let x = this.rainPositions[idx];
        let y = this.rainPositions[idx + 1] - this.rainSpeeds[i] * dt;
        let z = this.rainPositions[idx + 2];

        x -= 1.2 * dt;
        if (y < -1.0) y += 25.0;
        if (x < cx - halfSpan) x += halfSpan * 2;
        if (x > cx + halfSpan) x -= halfSpan * 2;
        if (z < cz - halfSpan) z += halfSpan * 2;
        if (z > cz + halfSpan) z -= halfSpan * 2;

        this.rainPositions[idx] = x;
        this.rainPositions[idx + 1] = y;
        this.rainPositions[idx + 2] = z;
        this.rainPositions[idx + 3] = x - 0.08;
        this.rainPositions[idx + 4] = y - 0.65;
        this.rainPositions[idx + 5] = z;
      }
      posAttr.needsUpdate = true;
    } else if (this.weather === 'snow') {
      const posAttr = this.snowPoints.geometry.attributes.position as THREE.BufferAttribute;
      const cx = centerPos.x;
      const cz = centerPos.z;
      const halfSpan = 24;

      for (let i = 0; i < this.activeCount; i++) {
        const idx = i * 3;
        const phase = this.snowPhases[i];
        let x = this.snowPositions[idx] + Math.sin(elapsed * 0.9 + phase) * 0.65 * dt;
        let y = this.snowPositions[idx + 1] - (1.45 + (i % 5) * 0.14) * dt;
        let z = this.snowPositions[idx + 2] + Math.cos(elapsed * 0.7 + phase) * 0.55 * dt;

        if (y < -0.6) y += 24.5;
        if (x < cx - halfSpan) x += halfSpan * 2;
        if (x > cx + halfSpan) x -= halfSpan * 2;
        if (z < cz - halfSpan) z += halfSpan * 2;
        if (z > cz + halfSpan) z -= halfSpan * 2;

        this.snowPositions[idx] = x;
        this.snowPositions[idx + 1] = y;
        this.snowPositions[idx + 2] = z;
      }
      posAttr.needsUpdate = true;
    } else if (this.weather === 'mist') {
      const posAttr = this.mistPoints.geometry.attributes.position as THREE.BufferAttribute;
      const cx = centerPos.x;
      const cz = centerPos.z;
      const halfSpan = 38;

      for (let i = 0; i < 120; i++) {
        const idx = i * 3;
        const phase = this.mistPhases[i];
        let x = this.mistPositions[idx] + Math.sin(elapsed * 0.15 + phase) * 0.6 * dt;
        const y = 1.6 + Math.sin(elapsed * 0.35 + phase) * 0.8 + (i % 4) * 1.1;
        let z = this.mistPositions[idx + 2] + 0.55 * dt;

        if (x < cx - halfSpan) x += halfSpan * 2;
        if (x > cx + halfSpan) x -= halfSpan * 2;
        if (z < cz - halfSpan) z += halfSpan * 2;
        if (z > cz + halfSpan) z -= halfSpan * 2;

        this.mistPositions[idx] = x;
        this.mistPositions[idx + 1] = y;
        this.mistPositions[idx + 2] = z;
      }
      posAttr.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.rainLines.geometry.dispose();
    this.rainMat.dispose();
    this.snowPoints.geometry.dispose();
    this.snowMat.dispose();
    this.mistPoints.geometry.dispose();
    this.mistMat.dispose();
    this.snowTex.dispose();
  }
}

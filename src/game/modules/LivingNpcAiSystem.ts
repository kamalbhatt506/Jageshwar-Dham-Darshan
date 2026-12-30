import * as THREE from 'three';
import { ResolvedQuality, TimeOfDay, WeatherType } from '../../data/types';
import { CollisionSystem } from '../CollisionSystem';
import { walkableHeightAt } from '../prng';

type PilgrimAiState =
  | 'walking'
  | 'praying-namaste'
  | 'observing-shrine'
  | 'resting-kund'
  | 'sheltering'
  | 'aarti-congregation';

interface AiActivityNode {
  x: number;
  z: number;
  lookX: number;
  lookZ: number;
  state: PilgrimAiState;
  dwellMin: number;
  dwellMax: number;
}

interface SmartPilgrimAgent {
  id: string;
  group: THREE.Group;
  bodyPivot: THREE.Group;
  torsoGroup: THREE.Group;
  leftHip: THREE.Group;
  rightHip: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  leftShoulder: THREE.Group;
  rightShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  headGroup: THREE.Group;
  diyaProp?: THREE.Group;
  state: PilgrimAiState;
  nodes: AiActivityNode[];
  nodeIndex: number;
  dwellTimer: number;
  speed: number;
  stridePhase: number;
  aartiSpot: THREE.Vector3;
  aartiLook: THREE.Vector3;
  shelterSpot: THREE.Vector3;
  phaseOffset: number;
}

const _dir = new THREE.Vector3();
const _target = new THREE.Vector3();
const _look = new THREE.Vector3();

/**
 * Independent Living NPC AI module (additive alongside LivingWorldManager).
 * Spawns 4 autonomous state-driven pilgrims who walk naturally between temple shrines,
 * pause to offer Namaste prayers, observe the sunken Brahma Kund, seek shelter under
 * Mandapa eaves during mountain drizzle/snow, and gather in synchronized devotional
 * choreography in front of the Main Jageshwar Temple during Live Aarti.
 */
export class LivingNpcAiSystem {
  private readonly scene: THREE.Scene;
  private readonly agents: SmartPilgrimAgent[] = [];
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];
  private time = 0;

  constructor(scene: THREE.Scene, contactShadowTexture?: THREE.Texture) {
    this.scene = scene;
    this.spawnAgents(contactShadowTexture);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMats.push(m);
    return m;
  }

  private buildPilgrimMesh(
    opts: {
      kurtaColor: number;
      pantColor: number;
      shawlColor: number;
      skinColor: number;
      hairColor: number;
      scale: number;
      hasCap: boolean;
      holdsDiya?: boolean;
    },
    contactShadowTexture?: THREE.Texture
  ) {
    const group = new THREE.Group();
    const bodyPivot = new THREE.Group();
    const torsoGroup = new THREE.Group();
    group.add(bodyPivot);

    const skinMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: opts.skinColor, roughness: 0.87, metalness: 0 })
    );
    const clothMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: opts.kurtaColor, roughness: 0.92, metalness: 0 })
    );
    const pantMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: opts.pantColor, roughness: 0.92, metalness: 0 })
    );
    const shawlMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: opts.shawlColor, roughness: 0.93, metalness: 0 })
    );
    const hairMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.92, metalness: 0 })
    );
    const shoeMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x433022, roughness: 0.92, metalness: 0 })
    );

    if (contactShadowTexture) {
      const sMat = this.trackMat(
        new THREE.MeshBasicMaterial({
          map: contactShadowTexture,
          transparent: true,
          depthWrite: false,
          opacity: 0.54,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      const disc = new THREE.Mesh(
        this.trackGeo(new THREE.PlaneGeometry(0.98 * opts.scale, 0.98 * opts.scale)),
        sMat
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.022;
      group.add(disc);
    }

    const thighGeo = this.trackGeo(new THREE.CylinderGeometry(0.08, 0.062, 0.38, 10));
    const calfGeo = this.trackGeo(new THREE.CylinderGeometry(0.06, 0.046, 0.36, 10));
    const shoeGeo = this.trackGeo(new THREE.CapsuleGeometry(0.046, 0.1, 4, 8));

    const makeLeg = (xOff: number) => {
      const hip = new THREE.Group();
      hip.position.set(xOff, 0.82, 0);
      const thigh = new THREE.Mesh(thighGeo, pantMat);
      thigh.position.y = -0.19;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.38, 0);
      const calf = new THREE.Mesh(calfGeo, pantMat);
      calf.position.y = -0.18;
      calf.castShadow = true;
      knee.add(calf);

      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.scale.set(1, 1, 0.72);
      shoe.position.set(0, -0.39, 0.032);
      knee.add(shoe);

      hip.add(knee);
      bodyPivot.add(hip);
      return { hip, knee };
    };

    const lLeg = makeLeg(-0.095);
    const rLeg = makeLeg(0.095);

    torsoGroup.position.set(0, 0.82, 0);
    bodyPivot.add(torsoGroup);

    const lowerTunic = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.162, 0.198, 0.34, 12)),
      clothMat
    );
    lowerTunic.scale.set(1.04, 1, 0.78);
    lowerTunic.position.y = 0.02;
    lowerTunic.castShadow = true;
    torsoGroup.add(lowerTunic);

    const upperTorso = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.186, 0.16, 0.42, 12)),
      clothMat
    );
    upperTorso.scale.set(1.05, 1, 0.76);
    upperTorso.position.y = 0.34;
    upperTorso.castShadow = true;
    torsoGroup.add(upperTorso);

    const yoke = new THREE.Mesh(
      this.trackGeo(new THREE.CapsuleGeometry(0.088, 0.22, 4, 10)),
      clothMat
    );
    yoke.rotation.z = Math.PI / 2;
    yoke.scale.set(1, 1, 0.85);
    yoke.position.set(0, 0.52, 0);
    torsoGroup.add(yoke);

    const shawl = new THREE.Mesh(
      this.trackGeo(new THREE.TorusGeometry(0.19, 0.04, 7, 16)),
      shawlMat
    );
    shawl.position.set(0, 0.36, 0.01);
    shawl.rotation.set(0.32, 0.1, 0.54);
    shawl.scale.set(1.05, 1.2, 0.75);
    torsoGroup.add(shawl);

    const upperArmGeo = this.trackGeo(new THREE.CylinderGeometry(0.054, 0.044, 0.25, 8));
    const forearmGeo = this.trackGeo(new THREE.CylinderGeometry(0.042, 0.034, 0.22, 8));
    const handGeo = this.trackGeo(new THREE.CapsuleGeometry(0.026, 0.045, 4, 6));

    const makeArm = (xOff: number) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(xOff, 0.52, 0);
      const upper = new THREE.Mesh(upperArmGeo, clothMat);
      upper.position.y = -0.125;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.25, 0);
      const forearm = new THREE.Mesh(forearmGeo, clothMat);
      forearm.position.y = -0.11;
      elbow.add(forearm);
      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.set(0, -0.245, 0.01);
      elbow.add(hand);

      shoulder.add(elbow);
      torsoGroup.add(shoulder);
      return { shoulder, elbow };
    };

    const lArm = makeArm(-0.232);
    const rArm = makeArm(0.232);

    // Optional small brass Aarti diya prop held in right hand during Live Aarti
    let diyaProp: THREE.Group | undefined;
    if (opts.holdsDiya) {
      diyaProp = new THREE.Group();
      const brassMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xc9923a, roughness: 0.42, metalness: 0.72 })
      );
      const flameMat = this.trackMat(
        new THREE.MeshBasicMaterial({ color: 0xffd166 })
      );
      const plate = new THREE.Mesh(
        this.trackGeo(new THREE.CylinderGeometry(0.11, 0.08, 0.025, 10)),
        brassMat
      );
      const flame = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(0.026, 0.09, 6)), flameMat);
      flame.position.y = 0.055;
      diyaProp.add(plate, flame);
      diyaProp.position.set(0, -0.26, 0.08);
      diyaProp.visible = false;
      rArm.elbow.add(diyaProp);
    }

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.6, 0);
    const neck = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.048, 0.055, 0.09, 8)),
      skinMat
    );
    neck.position.y = 0.04;
    headGroup.add(neck);

    const head = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.12, 12, 10)), skinMat);
    head.scale.set(0.92, 1.06, 0.96);
    head.position.y = 0.19;
    head.castShadow = true;
    headGroup.add(head);

    if (opts.hasCap) {
      const capMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x222026, roughness: 0.9, metalness: 0 })
      );
      const cap = new THREE.Mesh(
        this.trackGeo(new THREE.CylinderGeometry(0.12, 0.13, 0.088, 12)),
        capMat
      );
      cap.position.set(0, 0.3, -0.005);
      headGroup.add(cap);
    } else {
      const hair = new THREE.Mesh(
        this.trackGeo(new THREE.SphereGeometry(0.126, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6)),
        hairMat
      );
      hair.position.set(0, 0.202, -0.01);
      headGroup.add(hair);
    }

    torsoGroup.add(headGroup);
    bodyPivot.scale.setScalar(opts.scale);

    return {
      group,
      bodyPivot,
      torsoGroup,
      leftHip: lLeg.hip,
      rightHip: rLeg.hip,
      leftKnee: lLeg.knee,
      rightKnee: rLeg.knee,
      leftShoulder: lArm.shoulder,
      rightShoulder: rArm.shoulder,
      leftElbow: lArm.elbow,
      rightElbow: rArm.elbow,
      headGroup,
      diyaProp,
    };
  }

  private spawnAgents(contactShadowTexture?: THREE.Texture): void {
    const specs: Array<{
      id: string;
      kurtaColor: number;
      pantColor: number;
      shawlColor: number;
      skinColor: number;
      hairColor: number;
      scale: number;
      hasCap: boolean;
      holdsDiya: boolean;
      speed: number;
      nodes: AiActivityNode[];
      aartiSpot: THREE.Vector3;
      aartiLook: THREE.Vector3;
      shelterSpot: THREE.Vector3;
    }> = [
      {
        id: 'ai_pujari_assistant',
        kurtaColor: 0xd97326,
        pantColor: 0xe6dcc8,
        shawlColor: 0x9e3226,
        skinColor: 0xc28b65,
        hairColor: 0x241e1a,
        scale: 1.0,
        hasCap: false,
        holdsDiya: true,
        speed: 1.18,
        nodes: [
          { x: -4.0, z: 5.5, lookX: -4.0, lookZ: -4.0, state: 'praying-namaste', dwellMin: 5, dwellMax: 8 },
          { x: -9.8, z: 4.8, lookX: -12.6, lookZ: -6.8, state: 'praying-namaste', dwellMin: 4, dwellMax: 7 },
          { x: -1.8, z: 10.6, lookX: 2.6, lookZ: 12.6, state: 'resting-kund', dwellMin: 5, dwellMax: 8 },
        ],
        aartiSpot: new THREE.Vector3(-4.0, 0, 5.2),
        aartiLook: new THREE.Vector3(-4.0, 1.5, -5.0),
        shelterSpot: new THREE.Vector3(-5.8, 0, 1.5),
      },
      {
        id: 'ai_devotee_kumaon',
        kurtaColor: 0x7b3345,
        pantColor: 0xd9ccb8,
        shawlColor: 0xe0aa4c,
        skinColor: 0xc8926c,
        hairColor: 0x1e1916,
        scale: 0.94,
        hasCap: false,
        holdsDiya: false,
        speed: 1.05,
        nodes: [
          { x: 6.4, z: 6.6, lookX: 10.2, lookZ: 0.4, state: 'praying-namaste', dwellMin: 4, dwellMax: 7 },
          { x: 15.6, z: 4.4, lookX: 13.6, lookZ: -7.8, state: 'observing-shrine', dwellMin: 5, dwellMax: 8 },
          { x: 7.4, z: 7.2, lookX: 11.4, lookZ: 12.6, state: 'observing-shrine', dwellMin: 2, dwellMax: 4 },
          { x: 7.4, z: 12.2, lookX: 2.6, lookZ: 12.6, state: 'resting-kund', dwellMin: 5, dwellMax: 9 },
        ],
        aartiSpot: new THREE.Vector3(-1.8, 0, 6.4),
        aartiLook: new THREE.Vector3(-4.0, 1.5, -4.5),
        shelterSpot: new THREE.Vector3(-2.1, 0, 1.8),
      },
      {
        id: 'ai_sadhak_elder',
        kurtaColor: 0xd6cdb8,
        pantColor: 0xc8beaa,
        shawlColor: 0xc47b2e,
        skinColor: 0xb9825c,
        hairColor: 0xcacaca,
        scale: 0.97,
        hasCap: true,
        holdsDiya: false,
        speed: 0.92,
        nodes: [
          { x: -7.4, z: 8.6, lookX: -10.8, lookZ: 8.6, state: 'praying-namaste', dwellMin: 6, dwellMax: 9 },
          { x: -16.8, z: 2.2, lookX: -19.0, lookZ: 6.2, state: 'observing-shrine', dwellMin: 5, dwellMax: 8 },
          { x: -5.2, z: 6.8, lookX: -4.0, lookZ: -4.0, state: 'praying-namaste', dwellMin: 5, dwellMax: 8 },
        ],
        aartiSpot: new THREE.Vector3(-6.2, 0, 6.4),
        aartiLook: new THREE.Vector3(-4.0, 1.5, -4.5),
        shelterSpot: new THREE.Vector3(9.4, 0, 1.2),
      },
      {
        id: 'ai_pilgrim_traveler',
        kurtaColor: 0x3b5f63,
        pantColor: 0x343a40,
        shawlColor: 0xd9b982,
        skinColor: 0xc48e68,
        hairColor: 0x221d1a,
        scale: 1.01,
        hasCap: true,
        holdsDiya: false,
        speed: 1.22,
        nodes: [
          { x: -1.6, z: 16.4, lookX: 2.6, lookZ: 12.6, state: 'resting-kund', dwellMin: 4, dwellMax: 7 },
          { x: -1.8, z: 7.2, lookX: 2.6, lookZ: 12.6, state: 'observing-shrine', dwellMin: 1.2, dwellMax: 2.2 },
          { x: 6.4, z: 6.6, lookX: 11.4, lookZ: 12.6, state: 'observing-shrine', dwellMin: 1.5, dwellMax: 2.5 },
          { x: 15.8, z: 5.2, lookX: 13.6, lookZ: -7.8, state: 'observing-shrine', dwellMin: 1.0, dwellMax: 2.0 },
          { x: 16.4, z: 1.2, lookX: 26.0, lookZ: 0.0, state: 'observing-shrine', dwellMin: 5, dwellMax: 7 },
          { x: 17.0, z: -2.4, lookX: 13.6, lookZ: -7.8, state: 'praying-namaste', dwellMin: 5, dwellMax: 8 },
          { x: 15.8, z: 5.2, lookX: 11.4, lookZ: 12.6, state: 'observing-shrine', dwellMin: 1.0, dwellMax: 2.0 },
          { x: 6.4, z: 6.6, lookX: -4.0, lookZ: -4.0, state: 'praying-namaste', dwellMin: 2.0, dwellMax: 3.5 },
          { x: -1.8, z: 7.2, lookX: 2.6, lookZ: 12.6, state: 'observing-shrine', dwellMin: 1.0, dwellMax: 2.0 },
        ],
        aartiSpot: new THREE.Vector3(-4.0, 0, 7.6),
        aartiLook: new THREE.Vector3(-4.0, 1.6, -4.5),
        shelterSpot: new THREE.Vector3(10.8, 0, 1.2),
      },
    ];

    specs.forEach((sp, idx) => {
      const fig = this.buildPilgrimMesh(sp, contactShadowTexture);
      const start = sp.nodes[0];
      fig.group.position.set(start.x, walkableHeightAt(start.x, start.z), start.z);
      this.scene.add(fig.group);

      this.agents.push({
        id: sp.id,
        ...fig,
        state: 'walking',
        nodes: sp.nodes,
        nodeIndex: 1 % sp.nodes.length,
        dwellTimer: 0,
        speed: sp.speed,
        stridePhase: idx * 1.7,
        aartiSpot: sp.aartiSpot,
        aartiLook: sp.aartiLook,
        shelterSpot: sp.shelterSpot,
        phaseOffset: idx * 1.25,
      });
    });
  }

  private quality: ResolvedQuality = 'balanced';
  private frameCounter = 0;

  public setQuality(quality: ResolvedQuality): void {
    this.quality = quality;
  }

  public update(
    dt: number,
    timeOfDay: TimeOfDay,
    weather: WeatherType,
    liveAartiActive: boolean,
    aartiPulse = 0,
    collisions?: CollisionSystem,
    playerPos?: THREE.Vector3
  ): void {
    this.time += dt;
    this.frameCounter = (this.frameCounter + 1) & 255;
    const seekShelter = !liveAartiActive && (weather === 'drizzle' || weather === 'snow');
    const paceMul = timeOfDay === 'night' ? 0.72 : 1.0;
    const maxAnimDistSq = this.quality === 'low' ? 26 * 26 : 38 * 38;

    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      const dxP = playerPos ? playerPos.x - a.group.position.x : 0;
      const dzP = playerPos ? playerPos.z - a.group.position.z : 0;
      const animateLimbs =
        liveAartiActive ||
        !playerPos ||
        dxP * dxP + dzP * dzP <= maxAnimDistSq ||
        (this.frameCounter & 3) === (i & 3);

      if (animateLimbs) {
        const breath = Math.sin(this.time * 2.1 + a.phaseOffset);
        a.torsoGroup.scale.set(1 + breath * 0.007, 1 + breath * 0.008, 1 + breath * 0.009);
      }

      if (a.diyaProp) {
        a.diyaProp.visible = liveAartiActive;
      }

      if (liveAartiActive) {
        this.updateAgentToTarget(
          a,
          a.aartiSpot,
          a.aartiLook,
          dt,
          1.65,
          'aarti-congregation',
          aartiPulse,
          collisions,
          animateLimbs
        );
      } else if (seekShelter) {
        _look.set(-4.0, 1.2, 6.0);
        this.updateAgentToTarget(a, a.shelterSpot, _look, dt, 1.35, 'sheltering', 0, collisions, animateLimbs);
      } else {
        const curNode = a.nodes[a.nodeIndex];
        _target.set(curNode.x, walkableHeightAt(curNode.x, curNode.z), curNode.z);
        _look.set(curNode.lookX, 1.4, curNode.lookZ);

        if (a.dwellTimer > 0) {
          a.dwellTimer -= dt;
          if (animateLimbs) {
            this.applyStationaryPose(a, curNode.state, _look, dt, 0);
          }
          if (a.dwellTimer <= 0) {
            a.nodeIndex = (a.nodeIndex + 1) % a.nodes.length;
            a.state = 'walking';
          }
        } else {
          const arrived = this.stepWalkToward(a, _target, dt, a.speed * paceMul, collisions, animateLimbs);
          if (arrived) {
            a.state = curNode.state;
            a.dwellTimer =
              curNode.dwellMin +
              ((Math.sin(this.time + a.phaseOffset * 3.1) * 0.5 + 0.5) *
                (curNode.dwellMax - curNode.dwellMin));
          }
        }
      }
    }
  }

  private updateAgentToTarget(
    a: SmartPilgrimAgent,
    dest: THREE.Vector3,
    lookAt: THREE.Vector3,
    dt: number,
    speed: number,
    arrivedState: PilgrimAiState,
    aartiPulse: number,
    collisions?: CollisionSystem,
    animateLimbs = true
  ): void {
    const arrived = this.stepWalkToward(a, dest, dt, speed, collisions, animateLimbs);
    if (arrived) {
      a.state = arrivedState;
      if (animateLimbs) {
        this.applyStationaryPose(a, arrivedState, lookAt, dt, aartiPulse);
      }
    }
  }

  private stepWalkToward(
    a: SmartPilgrimAgent,
    dest: THREE.Vector3,
    dt: number,
    speed: number,
    collisions?: CollisionSystem,
    animateLimbs = true
  ): boolean {
    _dir.subVectors(dest, a.group.position);
    _dir.y = 0;
    const dist = _dir.length();
    if (dist < 0.42) return true;

    _dir.multiplyScalar(1 / dist);
    a.group.position.addScaledVector(_dir, Math.min(dist, speed * dt));
    collisions?.resolveNpc(a.group.position, 0.36, false);
    a.group.position.y = walkableHeightAt(a.group.position.x, a.group.position.z);

    _look.copy(a.group.position).add(_dir);
    a.group.lookAt(_look);

    if (!animateLimbs) return false;

    a.stridePhase += dt * (4.4 + speed * 2.1);
    const s = Math.sin(a.stridePhase);
    const c = Math.cos(a.stridePhase);
    a.leftHip.rotation.x = s * 0.34;
    a.rightHip.rotation.x = -s * 0.34;
    a.leftKnee.rotation.x = Math.max(0, -c) * 0.34;
    a.rightKnee.rotation.x = Math.max(0, c) * 0.34;
    a.leftShoulder.rotation.x = THREE.MathUtils.damp(a.leftShoulder.rotation.x, -s * 0.24, 10, dt);
    a.rightShoulder.rotation.x = THREE.MathUtils.damp(a.rightShoulder.rotation.x, s * 0.24, 10, dt);
    a.leftShoulder.rotation.z = THREE.MathUtils.damp(a.leftShoulder.rotation.z, 0.04, 8, dt);
    a.rightShoulder.rotation.z = THREE.MathUtils.damp(a.rightShoulder.rotation.z, -0.04, 8, dt);
    a.leftElbow.rotation.x = THREE.MathUtils.damp(a.leftElbow.rotation.x, -0.18, 10, dt);
    a.rightElbow.rotation.x = THREE.MathUtils.damp(a.rightElbow.rotation.x, -0.18, 10, dt);
    a.leftElbow.rotation.z = THREE.MathUtils.damp(a.leftElbow.rotation.z, 0, 8, dt);
    a.rightElbow.rotation.z = THREE.MathUtils.damp(a.rightElbow.rotation.z, 0, 8, dt);
    a.headGroup.rotation.x = THREE.MathUtils.damp(a.headGroup.rotation.x, 0, 6, dt);
    a.headGroup.rotation.y = THREE.MathUtils.damp(a.headGroup.rotation.y, 0, 6, dt);
    a.bodyPivot.position.y = Math.abs(c) * 0.025;
    a.torsoGroup.rotation.x = THREE.MathUtils.damp(a.torsoGroup.rotation.x, 0.02, 6, dt);
    return false;
  }

  private applyStationaryPose(
    a: SmartPilgrimAgent,
    state: PilgrimAiState,
    lookAt: THREE.Vector3,
    dt: number,
    aartiPulse: number
  ): void {
    const damp = 1 - Math.exp(-7 * dt);
    a.group.lookAt(lookAt.x, a.group.position.y, lookAt.z);

    a.leftHip.rotation.x *= 1 - damp;
    a.rightHip.rotation.x *= 1 - damp;
    a.leftKnee.rotation.x *= 1 - damp;
    a.rightKnee.rotation.x *= 1 - damp;
    a.bodyPivot.position.y = Math.sin(this.time * 2.0 + a.phaseOffset) * 0.005;

    if (state === 'aarti-congregation') {
      // Synchronized rhythmic Aarti devotion: priest waves diya in smooth circles; others sway/clap/Namaste
      if (a.diyaProp) {
        const circleT = this.time * 2.35;
        a.rightShoulder.rotation.x = THREE.MathUtils.damp(
          a.rightShoulder.rotation.x,
          -0.92 + Math.sin(circleT) * 0.24,
          10,
          dt
        );
        a.rightShoulder.rotation.z = THREE.MathUtils.damp(
          a.rightShoulder.rotation.z,
          -0.18 + Math.cos(circleT) * 0.22,
          10,
          dt
        );
        a.rightElbow.rotation.x = THREE.MathUtils.damp(a.rightElbow.rotation.x, -0.58, 10, dt);
        a.leftShoulder.rotation.x = THREE.MathUtils.damp(a.leftShoulder.rotation.x, -0.42, 8, dt);
        a.leftElbow.rotation.x = THREE.MathUtils.damp(a.leftElbow.rotation.x, -0.75, 8, dt);
      } else {
        // Gentle rhythmic devotional Namaste / soft clapping synced to Aarti cadence
        const clap = Math.sin(this.time * 4.4 + a.phaseOffset * 0.35) * 0.09 + aartiPulse * 0.08;
        a.leftShoulder.rotation.x = THREE.MathUtils.damp(a.leftShoulder.rotation.x, -0.58, 8, dt);
        a.rightShoulder.rotation.x = THREE.MathUtils.damp(a.rightShoulder.rotation.x, -0.58, 8, dt);
        a.leftShoulder.rotation.z = THREE.MathUtils.damp(a.leftShoulder.rotation.z, 0.2 + clap, 10, dt);
        a.rightShoulder.rotation.z = THREE.MathUtils.damp(a.rightShoulder.rotation.z, -0.2 - clap, 10, dt);
        a.leftElbow.rotation.x = THREE.MathUtils.damp(a.leftElbow.rotation.x, -0.94, 8, dt);
        a.rightElbow.rotation.x = THREE.MathUtils.damp(a.rightElbow.rotation.x, -0.94, 8, dt);
        a.leftElbow.rotation.z = THREE.MathUtils.damp(a.leftElbow.rotation.z, 0.44 - clap, 10, dt);
        a.rightElbow.rotation.z = THREE.MathUtils.damp(a.rightElbow.rotation.z, -0.44 + clap, 10, dt);
      }
      a.headGroup.rotation.x = THREE.MathUtils.damp(
        a.headGroup.rotation.x,
        0.08 + Math.sin(this.time * 2.2 + a.phaseOffset) * 0.04,
        6,
        dt
      );
      a.torsoGroup.rotation.x = THREE.MathUtils.damp(a.torsoGroup.rotation.x, 0.06, 6, dt);
    } else if (state === 'praying-namaste') {
      a.leftShoulder.rotation.x = THREE.MathUtils.damp(a.leftShoulder.rotation.x, -0.58, 6.5, dt);
      a.rightShoulder.rotation.x = THREE.MathUtils.damp(a.rightShoulder.rotation.x, -0.58, 6.5, dt);
      a.leftShoulder.rotation.z = THREE.MathUtils.damp(a.leftShoulder.rotation.z, 0.2, 6.5, dt);
      a.rightShoulder.rotation.z = THREE.MathUtils.damp(a.rightShoulder.rotation.z, -0.2, 6.5, dt);
      a.leftElbow.rotation.x = THREE.MathUtils.damp(a.leftElbow.rotation.x, -0.95, 6.5, dt);
      a.rightElbow.rotation.x = THREE.MathUtils.damp(a.rightElbow.rotation.x, -0.95, 6.5, dt);
      a.leftElbow.rotation.z = THREE.MathUtils.damp(a.leftElbow.rotation.z, 0.46, 6.5, dt);
      a.rightElbow.rotation.z = THREE.MathUtils.damp(a.rightElbow.rotation.z, -0.46, 6.5, dt);
      a.headGroup.rotation.x = THREE.MathUtils.damp(a.headGroup.rotation.x, 0.14, 5.5, dt);
      a.torsoGroup.rotation.x = THREE.MathUtils.damp(a.torsoGroup.rotation.x, 0.08, 5.5, dt);
    } else {
      // Observing shrine / resting near Kund / sheltering calmly
      a.leftShoulder.rotation.x = THREE.MathUtils.damp(a.leftShoulder.rotation.x, -0.08, 6, dt);
      a.rightShoulder.rotation.x = THREE.MathUtils.damp(a.rightShoulder.rotation.x, -0.08, 6, dt);
      a.leftShoulder.rotation.z = THREE.MathUtils.damp(a.leftShoulder.rotation.z, 0.05, 6, dt);
      a.rightShoulder.rotation.z = THREE.MathUtils.damp(a.rightShoulder.rotation.z, -0.05, 6, dt);
      a.leftElbow.rotation.x = THREE.MathUtils.damp(a.leftElbow.rotation.x, -0.22, 6, dt);
      a.rightElbow.rotation.x = THREE.MathUtils.damp(a.rightElbow.rotation.x, -0.22, 6, dt);
      a.leftElbow.rotation.z = THREE.MathUtils.damp(a.leftElbow.rotation.z, 0, 6, dt);
      a.rightElbow.rotation.z = THREE.MathUtils.damp(a.rightElbow.rotation.z, 0, 6, dt);
      a.headGroup.rotation.y = THREE.MathUtils.damp(
        a.headGroup.rotation.y,
        Math.sin(this.time * 0.7 + a.phaseOffset) * 0.24,
        4,
        dt
      );
      a.headGroup.rotation.x = THREE.MathUtils.damp(
        a.headGroup.rotation.x,
        state === 'resting-kund' ? 0.16 : -0.1,
        4,
        dt
      );
      a.torsoGroup.rotation.x = THREE.MathUtils.damp(a.torsoGroup.rotation.x, 0.02, 5, dt);
    }
  }

  public setShadows(enabled: boolean): void {
    for (const a of this.agents) {
      a.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = enabled;
        }
      });
    }
  }

  public dispose(): void {
    this.agents.forEach((a) => this.scene.remove(a.group));
    this.ownedGeos.forEach((g) => g.dispose());
    this.ownedMats.forEach((m) => m.dispose());
    this.agents.length = 0;
    this.ownedGeos.length = 0;
    this.ownedMats.length = 0;
  }
}

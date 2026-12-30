import * as THREE from 'three';
import { NPC_MISSIONS } from '../data/NPCMissionData';
import { ActiveMissionState, NPCMissionDef } from '../data/simulationTypes';
import { CollisionSystem } from './CollisionSystem';
import { walkableHeightAt } from './prng';

interface MissionNpcRuntime {
  def: NPCMissionDef;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  markerMesh: THREE.Mesh;
  markerMat: THREE.MeshStandardMaterial;
  pos: THREE.Vector3;
  yaw: number;
  walkPhase: number;
  idleSeed: number;
}

interface LostItemRuntime {
  missionId: string;
  itemId: string;
  x: number;
  z: number;
  root: THREE.Group;
  propGroup: THREE.Group;
}

export interface NPCMissionUpdateResult {
  nearbyMissionNpcId: string | null;
  nearbyLostItemId: string | null;
  escortDistanceToGoal: number | null;
  escortArrived: boolean;
}

const NPC_INTERACT_RADIUS = 3.45;
const LOST_ITEM_INTERACT_RADIUS = 2.85;
const _scratchPos = new THREE.Vector3();

/**
 * Procedural 3D manager for the 6 Temple Life Simulation Mission NPCs,
 * Lost Item 3D virtual props, collision-safe Escort AI, and Destination Beacon.
 */
export class NPCMissionManager {
  public readonly group = new THREE.Group();
  private readonly npcs: MissionNpcRuntime[] = [];
  private readonly lostItems: LostItemRuntime[] = [];
  private readonly sharedGeos: THREE.BufferGeometry[] = [];
  private readonly sharedMats: THREE.Material[] = [];

  private beaconGroup!: THREE.Group;
  private beaconRing!: THREE.Mesh;
  private beaconPillar!: THREE.Mesh;

  private activeMission: ActiveMissionState | null = null;
  private completedSet = new Set<string>();
  private lastActiveMissionId: string | null = null;
  private escortArrivedThisSession = false;

  constructor(scene: THREE.Scene, contactShadowTex: THREE.CanvasTexture) {
    this.group.name = 'LifeSimNPCMissionGroup';
    this.buildAllNpcs(contactShadowTex);
    this.buildLostItems();
    this.buildDestinationBeacon();
    scene.add(this.group);
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.sharedGeos.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.sharedMats.push(mat);
    return mat;
  }

  private buildAllNpcs(contactShadowTex: THREE.CanvasTexture): void {
    const shadowGeo = this.trackGeo(new THREE.PlaneGeometry(0.96, 0.96));
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );

    const shoeMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x302721, roughness: 0.9, metalness: 0.02 })
    );
    const capMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x4b4238, roughness: 0.88, metalness: 0.02 })
    );
    const capBandMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb6422d, roughness: 0.86, metalness: 0.04 })
    );

    // Anatomical composite geometries matching LivingNpcAiSystem proportions
    const legGeo = this.trackGeo(new THREE.CapsuleGeometry(0.068, 0.48, 4, 8));
    const shoeGeo = this.trackGeo(new THREE.BoxGeometry(0.11, 0.07, 0.21));
    const torsoGeo = this.trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.64, 10));
    const hipGeo = this.trackGeo(new THREE.CylinderGeometry(0.21, 0.23, 0.22, 10));
    const shawlGeo = this.trackGeo(new THREE.CylinderGeometry(0.215, 0.235, 0.24, 10, 1, false, -0.5, Math.PI * 1.45));
    const armGeo = this.trackGeo(new THREE.CapsuleGeometry(0.052, 0.44, 4, 8));
    const neckGeo = this.trackGeo(new THREE.CylinderGeometry(0.055, 0.062, 0.09, 8));
    const headGeo = this.trackGeo(new THREE.SphereGeometry(0.135, 12, 10));
    const hairGeo = this.trackGeo(new THREE.SphereGeometry(0.141, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58));
    const capGeo = this.trackGeo(new THREE.CylinderGeometry(0.13, 0.138, 0.11, 12));
    const capBandGeo = this.trackGeo(new THREE.CylinderGeometry(0.139, 0.141, 0.03, 12));
    const markerGeo = this.trackGeo(new THREE.OctahedronGeometry(0.125, 0));

    NPC_MISSIONS.forEach((def, idx) => {
      const app = def.npcAppearance;
      const root = new THREE.Group();
      const bodyGroup = new THREE.Group();
      bodyGroup.scale.setScalar(app.scale);
      root.add(bodyGroup);

      const kurtaMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: app.kurtaColor, roughness: 0.89, metalness: 0.02 })
      );
      const pantMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: app.pantColor, roughness: 0.91, metalness: 0.02 })
      );
      const shawlMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: app.shawlColor, roughness: 0.87, metalness: 0.03 })
      );
      const skinMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: app.skinColor, roughness: 0.85, metalness: 0.01 })
      );
      const hairMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: app.hairColor, roughness: 0.92, metalness: 0.02 })
      );

      // Contact shadow
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.y = 0.025;
      root.add(shadow);

      // Legs
      const leftLeg = new THREE.Group();
      leftLeg.position.set(-0.095, 0.72, 0);
      const lLegMesh = new THREE.Mesh(legGeo, pantMat);
      lLegMesh.position.y = -0.34;
      lLegMesh.castShadow = true;
      leftLeg.add(lLegMesh);
      const lShoe = new THREE.Mesh(shoeGeo, shoeMat);
      lShoe.position.set(0, -0.68, 0.035);
      leftLeg.add(lShoe);
      bodyGroup.add(leftLeg);

      const rightLeg = new THREE.Group();
      rightLeg.position.set(0.095, 0.72, 0);
      const rLegMesh = new THREE.Mesh(legGeo, pantMat);
      rLegMesh.position.y = -0.34;
      rLegMesh.castShadow = true;
      rightLeg.add(rLegMesh);
      const rShoe = new THREE.Mesh(shoeGeo, shoeMat);
      rShoe.position.set(0, -0.68, 0.035);
      rightLeg.add(rShoe);
      bodyGroup.add(rightLeg);

      // Torso & Kurta hem
      const hip = new THREE.Mesh(hipGeo, kurtaMat);
      hip.position.y = 0.78;
      hip.castShadow = true;
      bodyGroup.add(hip);

      const torso = new THREE.Mesh(torsoGeo, kurtaMat);
      torso.position.y = 1.12;
      torso.castShadow = true;
      bodyGroup.add(torso);

      const shawl = new THREE.Mesh(shawlGeo, shawlMat);
      shawl.position.y = 1.29;
      shawl.rotation.z = 0.14;
      shawl.castShadow = true;
      bodyGroup.add(shawl);

      // Arms
      const leftArm = new THREE.Group();
      leftArm.position.set(-0.23, 1.36, 0);
      const lArmMesh = new THREE.Mesh(armGeo, kurtaMat);
      lArmMesh.position.y = -0.24;
      lArmMesh.castShadow = true;
      leftArm.add(lArmMesh);
      bodyGroup.add(leftArm);

      const rightArm = new THREE.Group();
      rightArm.position.set(0.23, 1.36, 0);
      const rArmMesh = new THREE.Mesh(armGeo, kurtaMat);
      rArmMesh.position.y = -0.24;
      rArmMesh.castShadow = true;
      rightArm.add(rArmMesh);
      bodyGroup.add(rightArm);

      // Neck & Head
      const neck = new THREE.Mesh(neckGeo, skinMat);
      neck.position.y = 1.47;
      bodyGroup.add(neck);

      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 1.61;
      head.castShadow = true;
      bodyGroup.add(head);

      const hair = new THREE.Mesh(hairGeo, hairMat);
      hair.position.set(0, 1.625, -0.01);
      bodyGroup.add(hair);

      if (app.hasCap) {
        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.y = 1.71;
        bodyGroup.add(cap);
        const band = new THREE.Mesh(capBandGeo, capBandMat);
        band.position.y = 1.675;
        bodyGroup.add(band);
      }

      // Quest indicator diamond above head
      const markerMat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf4b942,
          roughness: 0.35,
          metalness: 0.55,
          emissive: 0x8f5d12,
          emissiveIntensity: 0.32,
        })
      );
      const markerMesh = new THREE.Mesh(markerGeo, markerMat);
      markerMesh.position.y = 2.08 * app.scale;
      root.add(markerMesh);

      const groundY = walkableHeightAt(def.npcHome.x, def.npcHome.z);
      const pos = new THREE.Vector3(def.npcHome.x, groundY, def.npcHome.z);
      const yaw = Math.atan2(def.npcHome.lookX - def.npcHome.x, def.npcHome.lookZ - def.npcHome.z);

      root.position.copy(pos);
      root.rotation.y = yaw;
      this.group.add(root);

      this.npcs.push({
        def,
        root,
        bodyGroup,
        leftLeg,
        rightLeg,
        leftArm,
        rightArm,
        markerMesh,
        markerMat,
        pos,
        yaw,
        walkPhase: idx * 1.1,
        idleSeed: idx * 1.7 + 0.5,
      });
    });
  }

  private buildLostItems(): void {
    const stonePadGeo = this.trackGeo(new THREE.CylinderGeometry(0.26, 0.29, 0.06, 10));
    const stonePadMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x8a8377, roughness: 0.92, metalness: 0.03 })
    );
    const beadGeo = this.trackGeo(new THREE.DodecahedronGeometry(0.038, 0));
    const beadMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7a4222,
        roughness: 0.8,
        metalness: 0.08,
        emissive: 0x3b1b09,
        emissiveIntensity: 0.2,
      })
    );
    const tasselGeo = this.trackGeo(new THREE.ConeGeometry(0.042, 0.12, 8));
    const tasselMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd44b2a, roughness: 0.82 })
    );

    const copperMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc67342,
        roughness: 0.36,
        metalness: 0.72,
        emissive: 0x4a240e,
        emissiveIntensity: 0.22,
      })
    );
    const kalashBodyGeo = this.trackGeo(new THREE.SphereGeometry(0.145, 14, 12));
    const kalashNeckGeo = this.trackGeo(new THREE.CylinderGeometry(0.072, 0.064, 0.09, 12));
    const kalashRimGeo = this.trackGeo(new THREE.TorusGeometry(0.078, 0.016, 8, 16));
    const leafGeo = this.trackGeo(new THREE.ConeGeometry(0.045, 0.14, 5));
    const leafMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x45733a, roughness: 0.82 })
    );
    const glowRingGeo = this.trackGeo(new THREE.RingGeometry(0.32, 0.42, 24));
    glowRingGeo.rotateX(-Math.PI / 2);
    const glowRingMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf4bd49,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    for (const mission of NPC_MISSIONS) {
      if (!mission.lostItem) continue;
      const item = mission.lostItem;
      const root = new THREE.Group();
      const groundY = walkableHeightAt(item.x, item.z);
      root.position.set(item.x, groundY, item.z);
      root.visible = false;

      const pad = new THREE.Mesh(stonePadGeo, stonePadMat);
      pad.position.y = 0.03;
      root.add(pad);

      const ring = new THREE.Mesh(glowRingGeo, glowRingMat);
      ring.position.y = 0.035;
      root.add(ring);

      const propGroup = new THREE.Group();
      propGroup.position.y = 0.22;

      if (item.kind === 'mala') {
        const count = 12;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const bead = new THREE.Mesh(beadGeo, beadMat);
          bead.position.set(Math.cos(ang) * 0.15, 0, Math.sin(ang) * 0.15);
          propGroup.add(bead);
        }
        const tassel = new THREE.Mesh(tasselGeo, tasselMat);
        tassel.position.set(0.18, -0.02, 0);
        tassel.rotation.z = -Math.PI / 2;
        propGroup.add(tassel);
      } else {
        const body = new THREE.Mesh(kalashBodyGeo, copperMat);
        body.scale.set(1, 0.88, 1);
        propGroup.add(body);
        const neck = new THREE.Mesh(kalashNeckGeo, copperMat);
        neck.position.y = 0.14;
        propGroup.add(neck);
        const rim = new THREE.Mesh(kalashRimGeo, copperMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.185;
        propGroup.add(rim);
        for (let i = 0; i < 3; i++) {
          const ang = (i / 3) * Math.PI * 2;
          const leaf = new THREE.Mesh(leafGeo, leafMat);
          leaf.position.set(Math.cos(ang) * 0.06, 0.21, Math.sin(ang) * 0.06);
          leaf.rotation.z = -Math.cos(ang) * 0.65;
          leaf.rotation.x = Math.sin(ang) * 0.65;
          propGroup.add(leaf);
        }
      }

      root.add(propGroup);
      this.group.add(root);

      this.lostItems.push({
        missionId: mission.id,
        itemId: item.id,
        x: item.x,
        z: item.z,
        root,
        propGroup,
      });
    }
  }

  private buildDestinationBeacon(): void {
    this.beaconGroup = new THREE.Group();
    this.beaconGroup.visible = false;

    const ringGeo = this.trackGeo(new THREE.RingGeometry(1.15, 1.45, 32));
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf4c454,
        transparent: true,
        opacity: 0.56,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.beaconRing = new THREE.Mesh(ringGeo, ringMat);
    this.beaconRing.position.y = 0.06;
    this.beaconGroup.add(this.beaconRing);

    const pillarGeo = this.trackGeo(new THREE.CylinderGeometry(0.18, 0.62, 3.4, 16, 1, true));
    const pillarMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf7d070,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.beaconPillar = new THREE.Mesh(pillarGeo, pillarMat);
    this.beaconPillar.position.y = 1.72;
    this.beaconGroup.add(this.beaconPillar);

    this.group.add(this.beaconGroup);
  }

  public syncMissionState(
    activeMission: ActiveMissionState | null,
    completedMissionIds: string[]
  ): void {
    const prevId = this.lastActiveMissionId;
    const nextId = activeMission?.missionId ?? null;

    // If a mission was abandoned/cancelled, smoothly return its NPC to home position
    if (prevId && prevId !== nextId && !completedMissionIds.includes(prevId)) {
      const npc = this.npcs.find((n) => n.def.id === prevId);
      if (npc) {
        const y = walkableHeightAt(npc.def.npcHome.x, npc.def.npcHome.z);
        npc.pos.set(npc.def.npcHome.x, y, npc.def.npcHome.z);
        npc.yaw = Math.atan2(
          npc.def.npcHome.lookX - npc.def.npcHome.x,
          npc.def.npcHome.lookZ - npc.def.npcHome.z
        );
        npc.root.position.copy(npc.pos);
        npc.root.rotation.y = npc.yaw;
      }
    }

    this.lastActiveMissionId = nextId;
    this.activeMission = activeMission;
    this.completedSet = new Set(completedMissionIds);
    this.escortArrivedThisSession = Boolean(activeMission?.escortArrived);

    // Position completed escort NPCs peacefully at their destination if not already there
    for (const npc of this.npcs) {
      const isCompleted = this.completedSet.has(npc.def.id);
      const isActive = activeMission?.missionId === npc.def.id;

      if (isCompleted && npc.def.destination) {
        const distFromDest = Math.hypot(
          npc.pos.x - npc.def.destination.x,
          npc.pos.z - npc.def.destination.z
        );
        if (distFromDest > npc.def.destination.radius + 1.5) {
          const dy = walkableHeightAt(npc.def.destination.x, npc.def.destination.z);
          npc.pos.set(npc.def.destination.x, dy, npc.def.destination.z);
          npc.root.position.copy(npc.pos);
        }
      }

      // Marker visibility & color
      if (isCompleted) {
        npc.markerMesh.visible = false;
      } else if (isActive && activeMission?.stage === 'ready-to-turn-in') {
        npc.markerMesh.visible = true;
        npc.markerMat.color.setHex(0x69d47c);
        npc.markerMat.emissive.setHex(0x1f6b31);
      } else if (isActive) {
        npc.markerMesh.visible = true;
        npc.markerMat.color.setHex(0xe8c474);
        npc.markerMat.emissive.setHex(0x634b18);
      } else {
        npc.markerMesh.visible = true;
        npc.markerMat.color.setHex(0xf4b942);
        npc.markerMat.emissive.setHex(0x8f5d12);
      }
    }

    // Lost items visibility: visible ONLY while their mission is active and not yet found
    for (const li of this.lostItems) {
      const show =
        Boolean(activeMission) &&
        activeMission?.missionId === li.missionId &&
        !activeMission.lostItemFound;
      li.root.visible = show;
    }

    // Destination beacon visibility
    let showBeacon = false;
    let bx = 0;
    let bz = 0;
    if (activeMission && activeMission.stage === 'in-progress') {
      const def = NPC_MISSIONS.find((m) => m.id === activeMission.missionId);
      if (def?.destination && !activeMission.escortArrived) {
        showBeacon = true;
        bx = def.destination.x;
        bz = def.destination.z;
      } else if (def?.directionPrompt && activeMission.directionAnswered) {
        showBeacon = true;
        bx = def.directionPrompt.confirmTargetX;
        bz = def.directionPrompt.confirmTargetZ;
      }
    }
    this.beaconGroup.visible = showBeacon;
    if (showBeacon) {
      this.beaconGroup.position.set(bx, walkableHeightAt(bx, bz), bz);
    }
  }

  public update(
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    collisions: CollisionSystem
  ): NPCMissionUpdateResult {
    let nearbyMissionNpcId: string | null = null;
    let bestNpcDist = NPC_INTERACT_RADIUS;
    let escortDistanceToGoal: number | null = null;

    for (const npc of this.npcs) {
      const isActiveEscort =
        this.activeMission?.missionId === npc.def.id &&
        (npc.def.type === 'guided-visitor' || npc.def.type === 'pilgrim-assistance') &&
        !this.activeMission.escortArrived &&
        !this.escortArrivedThisSession &&
        Boolean(npc.def.destination);

      let movingSpeed = 0;

      if (isActiveEscort && npc.def.destination) {
        const dest = npc.def.destination;
        const distNpcToDest = Math.hypot(dest.x - npc.pos.x, dest.z - npc.pos.z);
        const distPlayerToDest = Math.hypot(dest.x - playerPos.x, dest.z - playerPos.z);
        escortDistanceToGoal = Math.round(distNpcToDest);

        // Follow smoothly behind the player (or finish walking into the destination circle if player is already there)
        const targetX = distPlayerToDest <= dest.radius ? dest.x : playerPos.x;
        const targetZ = distPlayerToDest <= dest.radius ? dest.z : playerPos.z;
        const dx = targetX - npc.pos.x;
        const dz = targetZ - npc.pos.z;
        const distToTarget = Math.hypot(dx, dz);
        const stopThreshold = distPlayerToDest <= dest.radius ? 1.25 : 2.15;

        if (distToTarget > stopThreshold) {
          const speed = distToTarget > 6.5 ? 4.3 : 3.35;
          const step = Math.min(distToTarget - stopThreshold + 0.05, speed * dt);
          _scratchPos.copy(npc.pos);
          _scratchPos.x += (dx / distToTarget) * step;
          _scratchPos.z += (dz / distToTarget) * step;
          collisions.resolvePlayer(_scratchPos, 0.42);
          _scratchPos.y = walkableHeightAt(_scratchPos.x, _scratchPos.z);

          const moved = Math.hypot(_scratchPos.x - npc.pos.x, _scratchPos.z - npc.pos.z);
          movingSpeed = moved / Math.max(dt, 0.001);
          npc.pos.copy(_scratchPos);

          const targetYaw = Math.atan2(dx, dz);
          let dYaw = targetYaw - npc.yaw;
          while (dYaw > Math.PI) dYaw -= Math.PI * 2;
          while (dYaw < -Math.PI) dYaw += Math.PI * 2;
          npc.yaw += dYaw * Math.min(1, dt * 8.0);
        }

        // Check arrival at destination
        const postDistToDest = Math.hypot(dest.x - npc.pos.x, dest.z - npc.pos.z);
        escortDistanceToGoal = Math.round(postDistToDest);
        if (postDistToDest <= dest.radius) {
          this.escortArrivedThisSession = true;
        }
      }

      // Check proximity to player & turn politely toward player when nearby
      const distPlayer = Math.hypot(playerPos.x - npc.pos.x, playerPos.z - npc.pos.z);
      if (distPlayer < bestNpcDist) {
        bestNpcDist = distPlayer;
        nearbyMissionNpcId = npc.def.id;
      }

      if (movingSpeed < 0.15 && distPlayer < 5.0) {
        const faceYaw = Math.atan2(playerPos.x - npc.pos.x, playerPos.z - npc.pos.z);
        let dYaw = faceYaw - npc.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        npc.yaw += dYaw * Math.min(1, dt * 5.0);
      }

      npc.root.position.copy(npc.pos);
      npc.root.rotation.y = npc.yaw;

      // Animate walk or calm idle breathing
      if (movingSpeed > 0.25) {
        npc.walkPhase += dt * (4.8 + movingSpeed * 0.9);
        const swing = Math.sin(npc.walkPhase) * 0.48;
        npc.leftLeg.rotation.x = swing;
        npc.rightLeg.rotation.x = -swing;
        npc.leftArm.rotation.x = -swing * 0.65;
        npc.rightArm.rotation.x = swing * 0.65;
        npc.bodyGroup.position.y = Math.abs(Math.sin(npc.walkPhase)) * 0.03;
      } else {
        const decay = 1 - Math.exp(-8 * dt);
        npc.leftLeg.rotation.x *= 1 - decay;
        npc.rightLeg.rotation.x *= 1 - decay;
        npc.leftArm.rotation.x *= 1 - decay;
        npc.rightArm.rotation.x *= 1 - decay;
        npc.bodyGroup.position.y = Math.sin(elapsed * 1.6 + npc.idleSeed) * 0.012;
      }

      // Gentle quest diamond hover
      if (npc.markerMesh.visible) {
        npc.markerMesh.position.y =
          2.08 * npc.def.npcAppearance.scale + Math.sin(elapsed * 2.6 + npc.idleSeed) * 0.07;
        npc.markerMesh.rotation.y = elapsed * 1.4 + npc.idleSeed;
      }
    }

    // Check visible lost items
    let nearbyLostItemId: string | null = null;
    let bestLostDist = LOST_ITEM_INTERACT_RADIUS;
    for (const li of this.lostItems) {
      if (!li.root.visible) continue;
      li.propGroup.position.y = 0.22 + Math.sin(elapsed * 2.3) * 0.04;
      li.propGroup.rotation.y = elapsed * 0.8;
      const d = Math.hypot(playerPos.x - li.x, playerPos.z - li.z);
      if (d < bestLostDist) {
        bestLostDist = d;
        nearbyLostItemId = li.itemId;
      }
    }

    // Animate destination beacon if visible
    if (this.beaconGroup.visible) {
      const pulse = 0.94 + Math.sin(elapsed * 2.8) * 0.09;
      this.beaconRing.scale.set(pulse, 1, pulse);
      this.beaconPillar.rotation.y = elapsed * 0.4;
    }

    return {
      nearbyMissionNpcId,
      nearbyLostItemId,
      escortDistanceToGoal,
      escortArrived: this.escortArrivedThisSession,
    };
  }

  public setShadows(enabled: boolean): void {
    this.group.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = enabled && mesh !== this.beaconRing && mesh !== this.beaconPillar;
      }
    });
  }

  public dispose(): void {
    this.group.parent?.remove(this.group);
    for (const geo of this.sharedGeos) geo.dispose();
    for (const mat of this.sharedMats) mat.dispose();
    this.sharedGeos.length = 0;
    this.sharedMats.length = 0;
    this.npcs.length = 0;
    this.lostItems.length = 0;
  }
}

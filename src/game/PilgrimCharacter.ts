import * as THREE from 'three';
import { AvatarConfig } from '../data/types';

/**
 * Anatomically proportioned third-person Himalayan traveler & pilgrim character
 * built as a multi-part articulated THREE.Group with smooth hip/knee/shoulder/elbow
 * kinematics, subtle torso breathing, matte PBR fabrics/skin (metalness = 0),
 * layered Himalayan jacket & kurta, slim trousers, rounded trekking shoes,
 * a detailed 3D backpack with straps, and a grounded soft contact-shadow disc.
 */
export class PilgrimCharacter {
  public readonly root = new THREE.Group();
  private readonly bodyPivot = new THREE.Group();
  private readonly torsoGroup = new THREE.Group();

  private readonly leftHipPivot = new THREE.Group();
  private readonly rightHipPivot = new THREE.Group();
  private readonly leftKneePivot = new THREE.Group();
  private readonly rightKneePivot = new THREE.Group();

  private readonly leftShoulderPivot = new THREE.Group();
  private readonly rightShoulderPivot = new THREE.Group();
  private readonly leftElbowPivot = new THREE.Group();
  private readonly rightElbowPivot = new THREE.Group();

  private readonly headGroup = new THREE.Group();

  private readonly jacketMat: THREE.MeshStandardMaterial;
  private readonly innerTunicMat: THREE.MeshStandardMaterial;
  private readonly trouserMat: THREE.MeshStandardMaterial;
  private readonly hairMat: THREE.MeshStandardMaterial;
  private readonly shawlGroup = new THREE.Group();
  private readonly capGroup = new THREE.Group();
  private readonly tilakGroup = new THREE.Group();
  private readonly shadowDisc: THREE.Mesh;

  private stridePhase = 0;
  private lastStepHalfCycle = 0;
  private namasteBlend = 0;

  constructor(contactShadowTexture: THREE.Texture) {
    // High-matte PBR materials (roughness 0.84–0.94, metalness 0) so characters never look glossy/plastic
    this.jacketMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2c3844'), // Layered Himalayan slate-navy travel jacket
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.25,
    });
    this.innerTunicMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e2d7c5'), // Warm cream cotton kurta collar & lower hem
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.25,
    });
    const shawlMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c86c25'), // Matte saffron wool shawl
      roughness: 0.93,
      metalness: 0.0,
      envMapIntensity: 0.22,
    });
    this.trouserMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3a3632'), // Charcoal-earth slim trekking trousers
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.22,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#bf8964'), // Natural warm matte skin tone
      roughness: 0.86,
      metalness: 0.0,
      envMapIntensity: 0.2,
    });
    this.hairMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#211b17'),
      roughness: 0.91,
      metalness: 0.0,
      envMapIntensity: 0.2,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1d1815'),
      roughness: 0.84,
      metalness: 0.0,
    });
    const lipMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9c634d'),
      roughness: 0.86,
      metalness: 0.0,
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1f1e22'),
      roughness: 0.9,
      metalness: 0.0,
    });
    const capTrimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c97028'),
      roughness: 0.86,
      metalness: 0.0,
    });
    const shoeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4c3627'),
      roughness: 0.9,
      metalness: 0.0,
    });
    const soleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#24201d'),
      roughness: 0.94,
      metalness: 0.0,
    });
    const packMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#5a4636'), // Weathered canvas olive-brown Himalayan daypack
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.22,
    });
    const packAccentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3b2e24'), // Leather/webbing straps & pocket flap
      roughness: 0.88,
      metalness: 0.0,
    });
    const bedrollMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#7a5b3e'),
      roughness: 0.94,
      metalness: 0.0,
    });
    const bottleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4a6978'),
      roughness: 0.65,
      metalness: 0.12,
    });

    // Soft dark circular contact-shadow plane directly beneath the pilgrim's feet
    const shadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.12), shadowMat);
    this.shadowDisc.rotation.x = -Math.PI / 2;
    this.shadowDisc.position.y = 0.022;
    this.root.add(this.shadowDisc);

    this.root.add(this.bodyPivot);

    // =========================================================================
    // 1. ARTICULATED LEGS (Hip -> Thigh -> Knee -> Calf -> Rounded Shoe)
    // Total leg length = 0.86m (hip pivot at y = 0.86, ground at y = 0)
    // =========================================================================
    const buildLeg = (hipPivot: THREE.Group, kneePivot: THREE.Group, xOffset: number) => {
      hipPivot.position.set(xOffset, 0.86, 0);

      // Hip socket cap
      const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), this.trouserMat);
      hipCap.scale.set(1.0, 0.92, 1.05);
      hipCap.castShadow = true;
      hipPivot.add(hipCap);

      // Tapered upper thigh
      const thigh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.086, 0.068, 0.4, 12),
        this.trouserMat
      );
      thigh.position.y = -0.2;
      thigh.castShadow = true;
      hipPivot.add(thigh);

      // Knee articulation pivot
      kneePivot.position.set(0, -0.4, 0);
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.067, 10, 8), this.trouserMat);
      kneePivot.add(kneeCap);

      // Tapered lower leg / calf
      const calf = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.052, 0.37, 12),
        this.trouserMat
      );
      calf.position.y = -0.185;
      calf.castShadow = true;
      kneePivot.add(calf);

      // Ankle collar
      const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.054, 0.05, 10), shoeMat);
      ankle.position.y = -0.375;
      kneePivot.add(ankle);

      // Rounded sculpted hiking shoe (capsule upper + dark rubber sole)
      const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.12, 6, 10), shoeMat);
      shoeUpper.rotation.x = Math.PI / 2;
      shoeUpper.scale.set(1.05, 1.0, 0.78);
      shoeUpper.position.set(0, -0.415, 0.042);
      shoeUpper.castShadow = true;
      kneePivot.add(shoeUpper);

      const shoeSole = new THREE.Mesh(new THREE.CapsuleGeometry(0.053, 0.125, 4, 10), soleMat);
      shoeSole.rotation.x = Math.PI / 2;
      shoeSole.scale.set(1.08, 1.02, 0.36);
      shoeSole.position.set(0, -0.442, 0.042);
      kneePivot.add(shoeSole);

      hipPivot.add(kneePivot);
      this.bodyPivot.add(hipPivot);
    };
    buildLeg(this.leftHipPivot, this.leftKneePivot, -0.105);
    buildLeg(this.rightHipPivot, this.rightKneePivot, 0.105);

    // =========================================================================
    // 2. PELVIS, WAIST, SCULPTED TORSO & LAYERED HIMALAYAN JACKET
    // =========================================================================
    this.torsoGroup.position.set(0, 0.86, 0);
    this.bodyPivot.add(this.torsoGroup);

    // Pelvis / Waist foundation
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.168, 14, 10), this.trouserMat);
    pelvis.scale.set(1.12, 0.65, 0.8);
    pelvis.position.y = 0.03;
    pelvis.castShadow = true;
    this.torsoGroup.add(pelvis);

    // Cream inner kurta hem peeking softly below the Himalayan jacket
    const kurtaHem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.168, 0.195, 0.18, 16),
      this.innerTunicMat
    );
    kurtaHem.scale.set(1.06, 1.0, 0.78);
    kurtaHem.position.y = 0.03;
    kurtaHem.castShadow = true;
    this.torsoGroup.add(kurtaHem);

    // Lower torso / waist tapered cylinder
    const waist = new THREE.Mesh(
      new THREE.CylinderGeometry(0.182, 0.168, 0.24, 16),
      this.jacketMat
    );
    waist.scale.set(1.06, 1.0, 0.76);
    waist.position.y = 0.2;
    waist.castShadow = true;
    this.torsoGroup.add(waist);

    // Upper chest / ribcage (broad subtle anatomical taper)
    const chest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.205, 0.182, 0.28, 16),
      this.jacketMat
    );
    chest.scale.set(1.08, 1.0, 0.76);
    chest.position.y = 0.44;
    chest.castShadow = true;
    this.torsoGroup.add(chest);

    // Rounded shoulder yoke & clavicle bridge (smooth capsule across shoulders)
    const shoulderYoke = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.105, 0.25, 6, 12),
      this.jacketMat
    );
    shoulderYoke.rotation.z = Math.PI / 2;
    shoulderYoke.scale.set(1.0, 1.0, 0.88);
    shoulderYoke.position.set(0, 0.545, 0);
    shoulderYoke.castShadow = true;
    this.torsoGroup.add(shoulderYoke);

    // Jacket front placket / collar detail & warm inner kurta neckline
    const jacketCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.092, 0.028, 8, 18),
      this.jacketMat
    );
    jacketCollar.rotation.x = Math.PI / 2;
    jacketCollar.position.set(0, 0.605, 0.005);
    this.torsoGroup.add(jacketCollar);

    const innerNeckline = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.088, 0.07, 12),
      this.innerTunicMat
    );
    innerNeckline.position.set(0, 0.6, 0.01);
    this.torsoGroup.add(innerNeckline);

    const frontPlacket = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.012, 0.44, 4, 6),
      packAccentMat
    );
    frontPlacket.position.set(0, 0.34, 0.155);
    this.torsoGroup.add(frontPlacket);

    // Optional Saffron Angavastram Shawl (smooth rounded drape)
    const shawlChest = new THREE.Mesh(
      new THREE.TorusGeometry(0.205, 0.044, 8, 20),
      shawlMat
    );
    shawlChest.position.set(0, 0.38, 0.01);
    shawlChest.rotation.set(0.32, 0.14, 0.62);
    shawlChest.scale.set(1.06, 1.24, 0.76);
    shawlChest.castShadow = true;
    this.shawlGroup.add(shawlChest);

    const shawlTail = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.36, 4, 8),
      shawlMat
    );
    shawlTail.scale.set(1.15, 1.0, 0.42);
    shawlTail.position.set(-0.17, 0.14, -0.14);
    shawlTail.rotation.x = 0.14;
    this.shawlGroup.add(shawlTail);
    this.torsoGroup.add(this.shawlGroup);

    // =========================================================================
    // 3. DETAILED 3D HIMALAYAN TRAVELER BACKPACK WITH SHOULDER STRAPS
    // =========================================================================
    const backpackGroup = new THREE.Group();
    backpackGroup.position.set(0, 0.35, -0.195);

    // Main rounded backpack body (scaled capsule + tapered dome)
    const packMain = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.24, 6, 12), packMat);
    packMain.scale.set(1.18, 1.0, 0.72);
    packMain.castShadow = true;
    backpackGroup.add(packMain);

    // Top flap lid with subtle overhang
    const packLid = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), packAccentMat);
    packLid.scale.set(1.18, 0.42, 0.78);
    packLid.position.set(0, 0.185, -0.01);
    backpackGroup.add(packLid);

    // Front zippered outer pouch
    const frontPouch = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.082, 0.1, 5, 10),
      packAccentMat
    );
    frontPouch.scale.set(1.22, 1.0, 0.56);
    frontPouch.position.set(0, -0.05, -0.088);
    frontPouch.castShadow = true;
    backpackGroup.add(frontPouch);

    // Rolled Himalayan wool mat / bedroll strapped neatly on top
    const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.32, 12), bedrollMat);
    bedroll.rotation.z = Math.PI / 2;
    bedroll.position.set(0, 0.235, -0.015);
    bedroll.castShadow = true;
    backpackGroup.add(bedroll);

    // Side water flask tucked into right mesh pocket
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.15, 10), bottleMat);
    bottle.position.set(0.165, -0.04, -0.01);
    backpackGroup.add(bottle);

    // Dual contoured shoulder straps looping cleanly over the jacket shoulders
    [-0.125, 0.125].forEach((sx) => {
      const strap = new THREE.Mesh(
        new THREE.TorusGeometry(0.17, 0.018, 6, 18),
        packAccentMat
      );
      strap.rotation.y = Math.PI / 2;
      strap.scale.set(0.74, 1.24, 0.9);
      strap.position.set(sx, 0.04, 0.175);
      backpackGroup.add(strap);
    });

    // Chest buckle strap across front
    const sternumStrap = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.01, 0.22, 4, 6),
      packAccentMat
    );
    sternumStrap.rotation.z = Math.PI / 2;
    sternumStrap.position.set(0, 0.09, 0.335);
    backpackGroup.add(sternumStrap);

    this.torsoGroup.add(backpackGroup);

    // =========================================================================
    // 4. ARTICULATED ARMS (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
    // =========================================================================
    const buildArm = (shoulderPivot: THREE.Group, elbowPivot: THREE.Group, xOffset: number) => {
      shoulderPivot.position.set(xOffset, 0.545, 0);

      // Rounded deltoid shoulder cap
      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 8), this.jacketMat);
      deltoid.castShadow = true;
      shoulderPivot.add(deltoid);

      // Upper arm sleeve
      const upperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.062, 0.05, 0.26, 12),
        this.jacketMat
      );
      upperArm.position.y = -0.14;
      upperArm.castShadow = true;
      shoulderPivot.add(upperArm);

      // Elbow joint pivot
      elbowPivot.position.set(0, -0.275, 0);
      const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.049, 8, 8), this.jacketMat);
      elbowPivot.add(elbowCap);

      // Lower jacket cuff sleeve + natural wrist
      const lowerSleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.048, 0.041, 0.21, 10),
        this.jacketMat
      );
      lowerSleeve.position.y = -0.105;
      lowerSleeve.castShadow = true;
      elbowPivot.add(lowerSleeve);

      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.045, 8), skinMat);
      wrist.position.y = -0.225;
      elbowPivot.add(wrist);

      // Rounded sculpted palm & thumb silhouette
      const hand = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.052, 5, 8), skinMat);
      hand.scale.set(0.95, 1.0, 0.56);
      hand.position.set(0, -0.272, 0.008);
      elbowPivot.add(hand);

      shoulderPivot.add(elbowPivot);
      this.torsoGroup.add(shoulderPivot);
    };
    buildArm(this.leftShoulderPivot, this.leftElbowPivot, -0.255);
    buildArm(this.rightShoulderPivot, this.rightElbowPivot, 0.255);

    // =========================================================================
    // 5. NECK, PROPORTIONED HEAD, SCULPTED HAIR & SUBTLE FACIAL FEATURES
    // =========================================================================
    this.headGroup.position.set(0, 0.625, 0.005);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.064, 0.1, 12), skinMat);
    neck.position.y = 0.045;
    neck.castShadow = true;
    this.headGroup.add(neck);

    // Slightly oval human cranium & jawline
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 14), skinMat);
    head.scale.set(0.92, 1.07, 0.96);
    head.position.y = 0.2;
    head.castShadow = true;
    this.headGroup.add(head);

    // Subtle sculpted ears
    [-0.114, 0.114].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), skinMat);
      ear.scale.set(0.45, 1.05, 0.72);
      ear.position.set(ex, 0.195, -0.005);
      this.headGroup.add(ear);
    });

    // Subtle facial features (nose bridge, gentle eyes, brows, mouth)
    const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.022, 4, 6), skinMat);
    nose.position.set(0, 0.194, 0.124);
    nose.rotation.x = -0.2;
    this.headGroup.add(nose);

    [-0.038, 0.038].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), eyeMat);
      eye.position.set(ex, 0.212, 0.114);
      this.headGroup.add(eye);

      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.005, 0.024, 3, 6), this.hairMat);
      brow.rotation.z = Math.PI / 2;
      brow.position.set(ex, 0.232, 0.115);
      this.headGroup.add(brow);
    });

    const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.026, 3, 6), lipMat);
    mouth.rotation.z = Math.PI / 2;
    mouth.position.set(0, 0.156, 0.115);
    this.headGroup.add(mouth);

    // Sculpted layered hair crown & back nape
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.134, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
      this.hairMat
    );
    hairCrown.scale.set(0.95, 1.06, 1.0);
    hairCrown.position.set(0, 0.214, -0.012);
    hairCrown.castShadow = true;
    this.headGroup.add(hairCrown);

    const hairBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.075, 5, 10), this.hairMat);
    hairBack.scale.set(1.22, 1.0, 0.72);
    hairBack.position.set(0, 0.195, -0.078);
    this.headGroup.add(hairBack);

    // Traditional Sandalwood (Chandan) & Vermilion (Kumkum) Forehead Tilak — awarded after Sanctum Aarti
    const chandanMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e8be66'),
      roughness: 0.82,
      metalness: 0.0,
    });
    const kumkumMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c83420'),
      roughness: 0.8,
      metalness: 0.0,
    });
    const tilakStroke = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.032, 4, 6), chandanMat);
    tilakStroke.position.set(0, 0.242, 0.118);
    const tilakDot = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), kumkumMat);
    tilakDot.position.set(0, 0.236, 0.123);
    this.tilakGroup.add(tilakStroke, tilakDot);
    this.tilakGroup.visible = false;
    this.headGroup.add(this.tilakGroup);

    // Toggleable Traditional Kumaoni Cap
    const capBody = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.136, 0.095, 18), capMat);
    capBody.scale.set(0.96, 1.0, 1.04);
    capBody.position.set(0, 0.315, -0.006);
    capBody.castShadow = true;
    const capBand = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.014, 6, 18), capTrimMat);
    capBand.rotation.x = Math.PI / 2;
    capBand.scale.set(0.96, 1.04, 1.0);
    capBand.position.set(0, 0.275, -0.006);
    this.capGroup.add(capBody, capBand);
    this.capGroup.visible = false;
    this.headGroup.add(this.capGroup);

    this.torsoGroup.add(this.headGroup);
  }

  public applyAvatarConfig(config: AvatarConfig): void {
    this.capGroup.visible = config.kumaoniCap;
    this.shawlGroup.visible = config.saffronShawl;
    // Keep natural adult Himalayan traveler proportions & clothing
    this.bodyPivot.scale.set(1.0, 1.0, 1.0);
    this.jacketMat.color.set('#2c3844');
    this.innerTunicMat.color.set('#e2d7c5');
    this.trouserMat.color.set('#3a3632');
    this.hairMat.color.set('#211b17');
  }

  public setVisible(visible: boolean): void {
    this.root.visible = visible;
  }

  public setTilakVisible(visible: boolean): void {
    this.tilakGroup.visible = visible;
  }

  /**
   * Temporarily poses the pilgrim into a serene folded-hands Namaste gesture for
   * Portrait / Selfie postcard captures, then restores live limb rotations cleanly.
   */
  public withInstantNamastePose<T>(fn: () => T): T {
    const saved = {
      lArm: this.leftShoulderPivot.rotation.clone(),
      rArm: this.rightShoulderPivot.rotation.clone(),
      lFore: this.leftElbowPivot.rotation.clone(),
      rFore: this.rightElbowPivot.rotation.clone(),
      head: this.headGroup.rotation.clone(),
      lHipX: this.leftHipPivot.rotation.x,
      rHipX: this.rightHipPivot.rotation.x,
      lKneeX: this.leftKneePivot.rotation.x,
      rKneeX: this.rightKneePivot.rotation.x,
      bodyX: this.bodyPivot.rotation.x,
      bodyY: this.bodyPivot.position.y,
    };

    this.leftHipPivot.rotation.x = 0;
    this.rightHipPivot.rotation.x = 0;
    this.leftKneePivot.rotation.x = 0;
    this.rightKneePivot.rotation.x = 0;
    this.bodyPivot.rotation.x = 0;
    this.bodyPivot.position.y = 0;

    this.leftShoulderPivot.rotation.set(-0.68, 0.34, 0.2);
    this.rightShoulderPivot.rotation.set(-0.68, -0.34, -0.2);
    this.leftElbowPivot.rotation.set(-1.08, 0, 0.58);
    this.rightElbowPivot.rotation.set(-1.08, 0, -0.58);
    this.headGroup.rotation.set(0.11, 0, 0);

    try {
      return fn();
    } finally {
      this.leftShoulderPivot.rotation.copy(saved.lArm);
      this.rightShoulderPivot.rotation.copy(saved.rArm);
      this.leftElbowPivot.rotation.copy(saved.lFore);
      this.rightElbowPivot.rotation.copy(saved.rFore);
      this.headGroup.rotation.copy(saved.head);
      this.leftHipPivot.rotation.x = saved.lHipX;
      this.rightHipPivot.rotation.x = saved.rHipX;
      this.leftKneePivot.rotation.x = saved.lKneeX;
      this.rightKneePivot.rotation.x = saved.rKneeX;
      this.bodyPivot.rotation.x = saved.bodyX;
      this.bodyPivot.position.y = saved.bodyY;
    }
  }

  /**
   * Updates smooth hip/knee/arm articulation synchronized to movement speed,
   * subtle torso breathing/bob, and Namaste greeting gesture near the sanctum or NPCs.
   */
  public updateAnimation(
    dt: number,
    elapsed: number,
    groundSpeed: number,
    isRunning: boolean,
    namasteActive = false
  ): boolean {
    const moveFactor = Math.min(1, groundSpeed / 3.6);
    let footstepTriggered = false;

    const targetNamaste = namasteActive && moveFactor <= 0.08 ? 1 : 0;
    this.namasteBlend = THREE.MathUtils.damp(this.namasteBlend, targetNamaste, 5.4, dt);
    const nb = this.namasteBlend;

    // Subtle constant organic torso breathing even while idle
    const breath = Math.sin(elapsed * 2.15);
    this.torsoGroup.scale.set(1 + breath * 0.008, 1 + breath * 0.01, 1 + breath * 0.012);

    if (moveFactor > 0.06) {
      const freq = isRunning ? 9.4 : 6.6;
      this.stridePhase += dt * freq * (0.42 + moveFactor * 0.72);
      const hipAmp = (isRunning ? 0.58 : 0.38) * moveFactor;
      const kneeAmp = (isRunning ? 0.62 : 0.36) * moveFactor;
      const armAmp = (isRunning ? 0.5 : 0.32) * moveFactor;

      const s = Math.sin(this.stridePhase);
      const c = Math.cos(this.stridePhase);

      // Hip swing
      this.leftHipPivot.rotation.x = s * hipAmp;
      this.rightHipPivot.rotation.x = -s * hipAmp;

      // Natural trailing knee flexion on backswing/lift (always bends backwards: positive X)
      const leftKneeBend = Math.max(0, -c) * kneeAmp + Math.max(0, s) * kneeAmp * 0.28;
      const rightKneeBend = Math.max(0, c) * kneeAmp + Math.max(0, -s) * kneeAmp * 0.28;
      this.leftKneePivot.rotation.x = leftKneeBend;
      this.rightKneePivot.rotation.x = rightKneeBend;

      // Counter-swinging arms with gentle natural elbow bend
      const walkArmL = -s * armAmp;
      const walkArmR = s * armAmp;
      this.leftShoulderPivot.rotation.x = THREE.MathUtils.lerp(walkArmL, -0.68, nb);
      this.rightShoulderPivot.rotation.x = THREE.MathUtils.lerp(walkArmR, -0.68, nb);

      const walkElbowL = -0.14 - Math.max(0, s) * (isRunning ? 0.42 : 0.2) * moveFactor;
      const walkElbowR = -0.14 - Math.max(0, -s) * (isRunning ? 0.42 : 0.2) * moveFactor;
      this.leftElbowPivot.rotation.x = THREE.MathUtils.lerp(walkElbowL, -1.08, nb);
      this.rightElbowPivot.rotation.x = THREE.MathUtils.lerp(walkElbowR, -1.08, nb);

      // Detect footstrike every PI radians of stride phase
      const halfCycle = Math.floor(this.stridePhase / Math.PI);
      if (halfCycle !== this.lastStepHalfCycle) {
        this.lastStepHalfCycle = halfCycle;
        footstepTriggered = true;
      }

      // Grounded vertical gait bob + slight forward lean & natural torso counter-twist
      this.bodyPivot.position.y = Math.abs(c) * 0.036 * moveFactor;
      this.bodyPivot.rotation.x = (isRunning ? 0.08 : 0.035) * moveFactor;
      this.torsoGroup.rotation.y = s * 0.055 * moveFactor;
      this.torsoGroup.rotation.z = -s * 0.018 * moveFactor;
    } else {
      const damp = 1 - Math.exp(-10 * dt);
      this.leftHipPivot.rotation.x *= 1 - damp;
      this.rightHipPivot.rotation.x *= 1 - damp;
      this.leftKneePivot.rotation.x *= 1 - damp;
      this.rightKneePivot.rotation.x *= 1 - damp;
      this.bodyPivot.rotation.x *= 1 - damp;
      this.torsoGroup.rotation.y *= 1 - damp;
      this.torsoGroup.rotation.z *= 1 - damp;
      this.bodyPivot.position.y = breath * 0.008;

      // Respectful Namaste gesture when idle near Inner Sanctum or greeting an NPC
      const subtleBreath = breath * 0.02 * nb;
      this.leftShoulderPivot.rotation.x = THREE.MathUtils.damp(
        this.leftShoulderPivot.rotation.x,
        -0.68 * nb + subtleBreath,
        7.5,
        dt
      );
      this.rightShoulderPivot.rotation.x = THREE.MathUtils.damp(
        this.rightShoulderPivot.rotation.x,
        -0.68 * nb + subtleBreath,
        7.5,
        dt
      );
      this.leftElbowPivot.rotation.x = THREE.MathUtils.damp(
        this.leftElbowPivot.rotation.x,
        -0.1 - 0.98 * nb,
        7.5,
        dt
      );
      this.rightElbowPivot.rotation.x = THREE.MathUtils.damp(
        this.rightElbowPivot.rotation.x,
        -0.1 - 0.98 * nb,
        7.5,
        dt
      );
    }

    // Smoothly fold elbows and palms together into Anjali Mudra (Namaste) at chest center
    this.leftShoulderPivot.rotation.z = THREE.MathUtils.damp(
      this.leftShoulderPivot.rotation.z,
      0.06 + 0.16 * nb,
      7.5,
      dt
    );
    this.rightShoulderPivot.rotation.z = THREE.MathUtils.damp(
      this.rightShoulderPivot.rotation.z,
      -0.06 - 0.16 * nb,
      7.5,
      dt
    );
    this.leftShoulderPivot.rotation.y = THREE.MathUtils.damp(
      this.leftShoulderPivot.rotation.y,
      0.34 * nb,
      7.5,
      dt
    );
    this.rightShoulderPivot.rotation.y = THREE.MathUtils.damp(
      this.rightShoulderPivot.rotation.y,
      -0.34 * nb,
      7.5,
      dt
    );
    this.leftElbowPivot.rotation.z = THREE.MathUtils.damp(
      this.leftElbowPivot.rotation.z,
      0.58 * nb,
      7.5,
      dt
    );
    this.rightElbowPivot.rotation.z = THREE.MathUtils.damp(
      this.rightElbowPivot.rotation.z,
      -0.58 * nb,
      7.5,
      dt
    );

    // Gentle respectful head bow during Namaste
    this.headGroup.rotation.x = THREE.MathUtils.damp(this.headGroup.rotation.x, 0.15 * nb, 6.0, dt);
    this.headGroup.rotation.z = Math.sin(elapsed * 1.1) * 0.018 * (1 - nb * 0.6);

    return footstepTriggered;
  }
}

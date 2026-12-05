export interface Config {
    cpu:                 { [key: string]: number };
    version:             string;
    recordVersion:       RecordVersion;
    recordVersions:      string[];
    recordVersionsOf:    { [key: string]: RecordVersion[] };
    ownVersionRecords:   string[];
    render:              Render;
    stage:               Stage;
    difficulties:        Difficulties;
    player:              Player;
    monster:             TadokorosVariantClass;
    characters:          Characters;
    monsters:            MonsterElement[];
    weapons:             Weapons;
    camera:              Camera;
    quest:               Quest;
    feel:                Feel;
    tadokorosVariant:    TadokorosVariantClass;
    tadokorosRare:       TadokorosRare;
    coatOutfits:         CoatOutfits;
    silverOutfits:       SilverOutfits;
    miroyomiroyo:        Miroyomiroyo;
    miroyomiroyoVariant: MiroyomiroyoVariant;
    naokimura:           Naokimura;
    bokuhidevil:         Bokuhidevil;
    dededon:             Dededon;
    ikisugius:           Ikisugius;
    fxSounds:            FxSounds;
}

export interface Bokuhidevil {
    maxHP:            number;
    radius:           number;
    hurtRadius:       number;
    speed:            number;
    turnSpeed:        number;
    detectRange:      number;
    flinchDamage:     number;
    flinchTime:       number;
    blood:            number;
    carves:           number;
    tailCarves:       number;
    rage:             Rage;
    down:             BokuhidevilDown;
    flash:            BokuhidevilFlash;
    stun:             Stun;
    headZone:         HeadZone;
    backstepPressure: number;
    closeRange:       number;
    meleeStreak:      number;
    backstepCooldown: number;
    parts:            Part[];
    attacks:          BokuhidevilAttacks;
    rageRepeat:       RageRepeat;
    modelScale:       number;
    zoneRates:        ZoneRates;
    devilZoneRates:   ZoneRates;
    tailStump:        TailStump;
    rageMoves:        BokuhidevilRageMoves;
}

export interface BokuhidevilAttacks {
    lunge:          BackPress;
    breath:         { [key: string]: number | null };
    stamp:          ArmSwing;
    roar:           RoarClass;
    press:          BackPress;
    backstep:       RoarClass;
    tailSpin:       { [key: string]: number | null };
    charge:         { [key: string]: number | null };
    backPress:      BackPress;
    pounce:         ArmSwing;
    rockThrow:      RockThrow;
    backflipDive:   ArmSwing;
    armSwing:       ArmSwing;
    doubleSlam:     ArmSwing;
    somersaultSlam: ArmSwing;
    grabThrow:      GrabThrow;
    rushCharge:     ArmSwing;
    guard:          AttacksGuard;
    guardCounter:   ArmSwing;
    spinSweep:      ArmSwing;
}

export interface ArmSwing {
    clip?:        string;
    rageOnly?:    boolean;
    minRange:     number;
    startRange:   number;
    startAngle:   number;
    windup:       number;
    clipWindup?:  number;
    active:       number;
    recovery:     number;
    trackRatio:   number;
    move:         number[];
    dist:         number[];
    hit:          Array<number[]>;
    range:        number;
    halfAngle:    number;
    damage:       number;
    multi?:       boolean;
    limbs?:       Limb[];
    limbR?:       number;
    keepHitting?: boolean;
    cooldown:     number;
    firstDelay?:  number;
    shock?:       number;
    shockAhead?:  number;
    counterOnly?: boolean;
    fixedWindup?: boolean;
    bodyAhead?:   number;
    limbRadii?:   LimbRadii;
    frontAngle?:  number;
}

export interface LimbRadii {
    handL: number;
    handR: number;
}

export type Limb = "handL" | "handR" | "body";

export interface BackPress {
    minRange?:      number | null;
    startRange:     number;
    startAngle:     number;
    windup:         number;
    trackRatio:     number;
    active:         number;
    recovery:       number;
    maxLeap?:       number;
    radius?:        number;
    damage?:        number;
    spikesBrokenK?: number;
    cooldown?:      number | null;
    firstDelay?:    number | null;
    range?:         number;
    halfAngle?:     number;
    lunge?:         number;
    maxPin?:        number;
    mouth?:         number;
    spread?:        number;
    drag?:          number;
    breakDamage?:   number;
    failRadius?:    number;
    failDamage?:    number;
    releaseAt?:     number;
    stones?:        number;
    throwDist?:     number[];
    stepBack?:      number;
    bite?:          Bite;
    back?:          number;
    distance?:      number;
    fixedWindup?:   boolean;
    width?:         number;
}

export interface Bite {
    delay:      number;
    interval:   number;
    hpFraction: number;
    mashCount:  number;
    reach:      number;
}

export interface RoarClass {
    windup:      number;
    active:      number;
    recovery:    number;
    distance?:   number;
    startRange?: number;
    minRange?:   number | null;
    cooldown:    number | null;
    firstDelay?: number | null;
    radius?:     number;
    stunWindow?: number;
    startAngle?: number;
    trackRatio?: number;
    hits?:       BackstepHit[];
    bodyRadius?: number;
    height?:     number;
    maxLeap?:    number;
    maxPin?:     number;
}

export interface BackstepHit {
    at:     number;
    side:   number;
    reach:  number;
    radius: number;
    damage: number;
    head?:  boolean;
}

export interface GrabThrow {
    clip:         string;
    minRange:     number;
    startRange:   number;
    startAngle:   number;
    windup:       number;
    active:       number;
    recovery:     number;
    fixedWindup:  boolean;
    trackRatio:   number;
    grabAt:       number;
    grabWhiffEnd: number;
    throwAt:      number;
    range:        number;
    halfAngle:    number;
    damage:       number;
    cooldown:     number;
    firstDelay:   number;
}

export interface AttacksGuard {
    calmOnly:         boolean;
    minRange:         number;
    startRange:       number;
    startAngle:       number;
    windup:           number;
    active:           number;
    recovery:         number;
    fixedWindup:      boolean;
    trackRatio:       number;
    counterThreshold: number;
    counterHits:      number;
    cooldown:         number;
    firstDelay:       number;
}

export interface RockThrow {
    clip:       string;
    minRange:   number;
    startRange: number;
    startAngle: number;
    windup:     number;
    active:     number;
    recovery:   number;
    trackRatio: number;
    pullAt:     number;
    throwAt:    number;
    handAhead:  number;
    speed:      number;
    rockRadius: number;
    damage:     number;
    cooldown:   number;
    firstDelay: number;
}

export interface ZoneRates {
    head:   number;
    back:   number;
    body:   number;
    tail:   number;
    bonus?: number;
}

export interface BokuhidevilDown {
    damage: number;
    growth: number;
    time:   number;
}

export interface BokuhidevilFlash {
    range:       number;
    halfAngle:   number;
    blindTime:   number;
    fallTime:    number;
    confuseTime: number;
    wanderTime:  number;
}

export interface HeadZone {
    x:      number;
    z:      number;
    radius: number;
}

export interface Part {
    id:        ID;
    name:      string;
    x:         number;
    z:         number;
    radius:    number;
    hp:        number;
    rageOnly?: boolean;
}

export type ID = "clawL" | "clawR" | "horns" | "tail" | "spikes" | "hindL" | "hindR";

export interface Rage {
    hpRatio:  number;
    damage:   number;
    duration: number;
    tempo:    number;
    speed:    number;
    power:    number;
}

export interface BokuhidevilRageMoves {
    cooldown: number;
}

export interface RageRepeat {
    breath: number;
    stamp:  number;
}

export interface Stun {
    threshold: number;
    growth:    number;
    max:       number;
    time:      number;
    guard:     number;
}

export interface TailStump {
    z:      number;
    radius: number;
}

export interface Camera {
    fov:               number;
    distance:          number;
    targetHeight:      number;
    minPitch:          number;
    maxPitch:          number;
    startPitch:        number;
    sensitivity:       number;
    keySpeed:          number;
    followSharpness:   number;
    rotateSharpness:   number;
    lookAhead:         number;
    lookAheadMax:      number;
    autoDelay:         number;
    autoDelayCharging: number;
    autoSpeed:         number;
    autoStartAngle:    number;
    autoStopAngle:     number;
    fly:               Fly;
    aim:               Aim;
    cinematic:         Cinematic;
}

export interface Aim {
    distance:     number;
    targetHeight: number;
    pitch:        number;
    side:         number;
    lookAhead:    number;
    autoDelay:    number;
    autoSpeed:    number;
}

export interface Cinematic {
    distance:        number;
    pitch:           number;
    height:          number;
    orbitSpeed:      number;
    followSharpness: number;
}

export interface Fly {
    pull:      number;
    lookUp:    number;
    pitchDown: number;
}

export interface Characters {
    takuya:    Takuya;
    dokata:    Dokata;
    tono:      Tono;
    miura:     Miura;
    suzuki:    CharactersSuzuki;
    kimura:    Kimura;
    katsuragi: Katsuragi;
    tanioka:   Tanioka;
    hirano:    Hirano;
    nktidksg:  Nktidksg;
}

export interface Dokata {
    name:             string;
    weapon:           string;
    icon:             string;
    skills:           string[];
    face:             string;
    faceHurt:         string;
    skin:             number;
    outfit:           DokataOutfit;
    randomVoiceClips: boolean;
    voices:           DokataVoices;
}

export interface DokataOutfit {
    shirt:  number;
    pants:  number;
    shoe:   number;
    shorts: boolean;
    briefs: boolean;
}

export interface DokataVoices {
    heroSwing:   string[];
    heroAttack:  string[];
    heroDoba:    string[];
    heroBurst:   string[];
    heroHurt:    string[];
    heroDefeat:  string[];
    battleStart: string[];
    heroVictory: string[];
}

export interface Hirano {
    name:            string;
    weapon:          string;
    icon:            string;
    skills:          string[];
    face:            string;
    faceHurt:        string;
    skin:            number;
    kv:              null;
    swingVoiceEvery: boolean;
    voices:          HiranoVoices;
    outfit:          HiranoOutfit;
    suit:            string;
}

export interface HiranoOutfit {
    shirt:       number;
    pants:       number;
    shoe:        number;
    dressShirt?: boolean;
}

export interface HiranoVoices {
    heroAttack:  string[];
    heroHurt:    string[];
    battleStart: string[];
    heroSwing:   string[];
    heroHeal:    string[];
    heroBind:    string[];
}

export interface Katsuragi {
    name:            string;
    weapon:          string;
    icon:            string;
    skills:          string[];
    face:            string;
    faceHurt:        string;
    skin:            number;
    kv:              null;
    swingVoiceEvery: boolean;
    voices:          KatsuragiVoices;
    outfit:          HiranoOutfit;
    hair:            KatsuragiHair;
}

export interface KatsuragiHair {
    style: string;
    color: number;
}

export interface KatsuragiVoices {
    heroAttack:  string[];
    heroHurt:    string[];
    battleStart: string[];
    heroSwing:   string[];
    heroRage?:   string[];
    heroCounter: string[];
    heroGauge?:  string[];
    heroVictory: string[];
    heroHeal?:   string[];
}

export interface Kimura {
    name:     string;
    weapon:   string;
    icon:     string;
    skills:   string[];
    face:     string;
    faceHurt: string;
    skin:     number;
    kv:       null;
    voices:   KimuraVoices;
    outfit:   HiranoOutfit;
    hair:     KatsuragiHair;
}

export interface KimuraVoices {
    heroAttack:  string[];
    heroHurt:    string[];
    battleStart: string[];
    heroSwing:   string[];
}

export interface Miura {
    name:     string;
    weapon:   string;
    icon:     string;
    skills:   string[];
    face:     string;
    faceHurt: string;
    skin:     number;
    kv:       null;
    voices:   KimuraVoices;
    outfit:   MiuraOutfit;
    hair:     KatsuragiHair;
}

export interface MiuraOutfit {
    shirt:       number;
    pants:       number;
    shoe:        number;
    stripes:     boolean;
    stripeColor: number;
}

export interface Nktidksg {
    name:             string;
    weapon:           string;
    icon:             string;
    skills:           string[];
    face:             string;
    faceHurt:         string;
    skin:             number;
    kv:               null;
    randomVoiceClips: boolean;
    voices:           { [key: string]: string[] };
    outfit:           HiranoOutfit;
    suit:             string;
}

export interface CharactersSuzuki {
    name:      string;
    weapon:    string;
    icon:      string;
    skills:    string[];
    face:      string;
    faceHurt:  string;
    faceDemon: string;
    skin:      number;
    kv:        null;
    voices:    SuzukiVoices;
    outfit:    DokataOutfit;
    hair:      SuzukiHair;
}

export interface SuzukiHair {
    style:  string;
    colors: number[];
}

export interface SuzukiVoices {
    heroAttack:  string[];
    heroHurt:    string[];
    battleStart: string[];
    heroSwing:   string[];
    heroDemon:   string[];
    heroRush:    string[];
    heroTired:   string[];
}

export interface Takuya {
    name:             string;
    weapon:           string;
    icon:             string;
    skills:           string[];
    face:             string;
    faceHurt:         string;
    skin:             number;
    outfit:           DokataOutfit;
    randomVoiceClips: boolean;
    voices:           KatsuragiVoices;
}

export interface Tanioka {
    name:        string;
    weapon:      string;
    icon:        string;
    skills:      string[];
    face:        string;
    faceHurt:    string;
    skin:        number;
    kv:          null;
    voices:      TaniokaVoices;
    outfit:      HiranoOutfit;
    suit:        string;
    outfitName?: string;
    coat?:       boolean;
    suitBlack?:  boolean;
}

export interface TaniokaVoices {
    heroAttack:  string[];
    heroHurt:    string[];
    battleStart: string[];
    heroSwing:   string[];
    heroDown:    string[];
    heroTailCut: string[];
}

export interface Tono {
    face:     string;
    faceHurt: string;
    skin:     number;
    hair:     SuzukiHair;
    name:     string;
    weapon:   string;
    icon:     string;
    skills:   string[];
    voices:   string;
}

export interface CoatOutfits {
    tanioka: Tanioka;
}

export interface Dededon {
    maxHP:            number;
    radius:           number;
    hurtRadius:       number;
    speed:            number;
    turnSpeed:        number;
    detectRange:      number;
    flinchDamage:     number;
    flinchTime:       number;
    blood:            number;
    carves:           number;
    tailCarves:       number;
    rage:             Rage;
    down:             BokuhidevilDown;
    flash:            BokuhidevilFlash;
    stun:             Stun;
    headZone:         HeadZone;
    backstepPressure: number;
    closeRange:       number;
    meleeStreak:      number;
    backstepCooldown: number;
    parts:            Part[];
    attacks:          DededonAttacks;
    rageRepeat:       RageRepeat;
    sizeScale:        number;
    cameraScale:      number;
    tellLead:         number;
    frontAngle:       number;
    modelScale:       number;
    fixedDamage:      number;
    zoneRates:        ZoneRates;
    bluntZoneRates:   ZoneRates;
    cutZoneRates:     ZoneRates;
    rageMoves:        BokuhidevilRageMoves;
}

export interface DededonAttacks {
    roar:        RoarClass;
    neckBite:    BackArmGrab;
    rotScream:   RotScream;
    backArmGrab: BackArmGrab;
    wingSlam:    BackArmGrab;
    stalkLunge:  BackArmGrab;
}

export interface BackArmGrab {
    clip:        string;
    windup:      number;
    active:      number;
    recovery:    number;
    minRange:    number;
    startRange:  number;
    startAngle:  number;
    trackRatio:  number;
    hit:         Array<number[]>;
    limbs:       string[];
    limbR:       number;
    limbMaxY?:   number;
    cooldown:    number;
    firstDelay:  number;
    move?:       number[];
    dist?:       number[];
    shock?:      number;
    shockAhead?: number;
}

export interface RotScream {
    clip:       string;
    windup:     number;
    clipWindup: number;
    active:     number;
    recovery:   number;
    minRange:   number;
    startRange: number;
    startAngle: number;
    trackRatio: number;
    hit:        Array<number[]>;
    fromHead:   boolean;
    range:      number;
    halfAngle:  number;
    cooldown:   number;
    firstDelay: number;
}

export interface Difficulties {
    easy:      Easy;
    normal:    Easy;
    hard:      Easy;
    superhard: Superhard;
}

export interface Easy {
    label:         string;
    heals:         number;
    monsterHP:     number;
    monsterDamage: number;
}

export interface Superhard {
    label:         string;
    shareLabel:    string;
    heals:         number;
    monsterHP:     number;
    monsterDamage: number;
    partHP:        number;
    extraMoves:    boolean;
}

export interface Feel {
    hitStopSlash:  number;
    hitStopCharge: number[];
    inputBuffer:   number;
    strokeLead:    number;
}

export interface FxSounds {
    demonRelease:  string;
    rareEyeCharge: null;
    rareBeam:      string;
    rareLockOn:    null;
    rareScan:      null;
    tachiSpark:    null;
    bowSpark:      null;
    waterHit:      null;
    poisoned:      null;
    poisonTick:    string;
    rareShatter:   null;
}

export interface Ikisugius {
    maxHP:            number;
    radius:           number;
    hurtRadius:       number;
    speed:            number;
    turnSpeed:        number;
    detectRange:      number;
    flinchDamage:     number;
    flinchTime:       number;
    blood:            number;
    carves:           number;
    tailCarves:       number;
    rage:             Rage;
    down:             BokuhidevilDown;
    flash:            BokuhidevilFlash;
    stun:             Stun;
    headZone:         HeadZone;
    backstepPressure: number;
    closeRange:       number;
    meleeStreak:      number;
    backstepCooldown: number;
    parts:            Part[];
    attacks:          IkisugiusAttacks;
    rageRepeat:       RageRepeat;
    rageMoves:        IkisugiusRageMoves;
    tailStump:        TailStump;
    roarActive:       number;
    stamina:          Stamina;
    zoneRates:        ZoneRates;
    cutZoneRates:     ZoneRates;
    bluntZoneRates:   ZoneRates;
    modelScale:       number;
    hitY:             number;
    roarWindup:       number;
}

export interface IkisugiusAttacks {
    lunge:         BackPress;
    breath:        BackPress;
    stamp:         Stamp;
    roar:          RoarClass;
    press:         BackPress;
    backstep:      LandClass;
    tailSpin:      { [key: string]: number | null };
    charge:        { [key: string]: number | null };
    backPress:     BackPress;
    bodyBlast:     { [key: string]: number | null };
    kamikaze:      { [key: string]: number | null };
    lowDive:       { [key: string]: number | null };
    tailBombs:     ChestThrow;
    bite:          { [key: string]: number | null };
    stumbleCharge: { [key: string]: number };
    takeoff:       RoarClass;
    land:          LandClass;
    flight:        Flight;
    carpetBomb:    { [key: string]: number };
    tailFlick:     ChestThrow;
    spinScatter:   BackPress;
    chestThrow:    ChestThrow;
    bellyPress:    { [key: string]: number | null };
    fuseLine:      ChestThrow;
    critical:      BackPress;
    tailSling:     { [key: string]: number };
    wingSlam:      ChestThrow;
    bomb:          Bomb;
}

export interface LandClass {
    windup:      number;
    active:      number;
    recovery:    number;
    distance?:   number;
    trackRatio?: number;
    jump?:       number;
}

export interface Bomb {
    fuse:       number[];
    rageFuse:   number[];
    radius:     number;
    damage:     number;
    contact:    number;
    touch:      number;
    jitter:     number;
    gravity:    number;
    flightTime: number[];
}

export interface ChestThrow {
    minRange:    number;
    startRange:  number;
    startAngle:  number;
    windup:      number;
    trackRatio:  number;
    active:      number;
    hitAt:       number;
    stones:      number;
    spread?:     number;
    throwDist?:  number[];
    recovery:    number;
    cooldown:    number;
    firstDelay:  number;
    gap?:        number;
    first?:      number;
    chain?:      number;
    radius?:     number;
    frontAngle?: number;
    damage?:     number;
    scatter?:    number[];
    inner?:      number;
    outer?:      number;
    rear?:       number;
    front?:      number;
}

export interface Flight {
    height:  number;
    speed:   number;
    keep:    number;
    maxTime: number;
}

export interface Stamp {
    startRange: number;
    startAngle: number;
    windup:     number;
    trackRatio: number;
    active:     number;
    recovery:   number;
    damage:     number;
    reach:      number;
    side:       number;
    radius:     number;
    step:       number;
}

export interface IkisugiusRageMoves {
    cooldown: number;
    stones:   number;
}

export interface Stamina {
    max:       number;
    tiredTime: number;
    slow:      number;
    pause:     number;
    pantEvery: number[];
    cost:      { [key: string]: number };
}

export interface Miroyomiroyo {
    maxHP:            number;
    radius:           number;
    hurtRadius:       number;
    speed:            number;
    turnSpeed:        number;
    detectRange:      null;
    flinchDamage:     number;
    flinchTime:       number;
    blood:            number;
    carves:           number;
    tailCarves:       number;
    rage:             Rage;
    down:             BokuhidevilDown;
    flash:            BokuhidevilFlash;
    stun:             Stun;
    headZone:         HeadZone;
    backstepPressure: number;
    closeRange:       number;
    meleeStreak:      number;
    backstepCooldown: number;
    parts:            Part[];
    attacks:          MiroyomiroyoAttacks;
    rageRepeat:       RageRepeat;
    miro:             MiroyomiroyoMiro;
    cameraScale:      number;
    cameraScaleWater: number;
    hitY:             number;
    hurtHigh:         number;
    zoneRates:        ZoneRates;
    bluntZoneRates:   ZoneRates;
    cutZoneRates:     ZoneRates;
}

export interface MiroyomiroyoAttacks {
    lunge:      BackPress;
    breath:     { [key: string]: number | null };
    stamp:      { [key: string]: number | null };
    roar:       RoarClass;
    press:      BackPress;
    backstep:   LandClass;
    tailSpin:   { [key: string]: number | null };
    charge:     { [key: string]: number | null };
    backPress:  { [key: string]: number | null };
    stomp3:     RoarClass;
    biteLunge:  { [key: string]: number | null };
    washSide:   RoarClass;
    washV:      { [key: string]: number };
    washSweep:  { [key: string]: number };
    washSpiral: { [key: string]: number };
    washRain:   { [key: string]: number };
    washDash:   { [key: string]: number | null };
    washH:      { [key: string]: number };
}

export interface MiroyomiroyoMiro {
    charge: MiroCharge;
    puddle: Puddle;
    tired:  Tired;
    expose: number;
}

export interface MiroCharge {
    max:    number;
    refill: number;
}

export interface Puddle {
    radius: number;
    life:   number;
    slow:   number;
    max:    number;
}

export interface Tired {
    attacks: number;
    time:    number;
}

export interface MiroyomiroyoVariant {
    maxHP:            number;
    radius:           number;
    hurtRadius:       number;
    speed:            number;
    turnSpeed:        number;
    detectRange:      null;
    flinchDamage:     number;
    flinchTime:       number;
    blood:            number;
    carves:           number;
    tailCarves:       number;
    rage:             Rage;
    down:             BokuhidevilDown;
    flash:            BokuhidevilFlash;
    stun:             Stun;
    headZone:         HeadZone;
    backstepPressure: number;
    closeRange:       number;
    meleeStreak:      number;
    backstepCooldown: number;
    parts:            Part[];
    attacks:          MiroyomiroyoAttacks;
    rageRepeat:       RageRepeat;
    miro:             MiroyomiroyoVariantMiro;
    cameraScale:      number;
    cameraScaleWater: number;
    hitY:             number;
    hurtHigh:         number;
    zoneRates:        ZoneRates;
    bluntZoneRates:   ZoneRates;
    cutZoneRates:     ZoneRates;
    power:            number;
}

export interface MiroyomiroyoVariantMiro {
    charge:     MiroCharge;
    puddle:     Puddle;
    tired:      Tired;
    expose:     number;
    waterColor: number;
    poison:     Poison;
}

export interface Poison {
    duration: number;
    interval: number;
    damage:   number;
}

export interface TadokorosVariantClass {
    maxHP:            number;
    radius:           number;
    hurtRadius:       number;
    speed:            number;
    turnSpeed:        number;
    detectRange:      number;
    flinchDamage:     number;
    flinchTime:       number;
    blood:            number;
    carves:           number;
    tailCarves:       number;
    rage:             Rage;
    down:             BokuhidevilDown;
    flash:            BokuhidevilFlash;
    stun:             Stun;
    headZone:         HeadZone;
    backstepPressure: number;
    closeRange:       number;
    meleeStreak:      number;
    backstepCooldown: number;
    parts:            Part[];
    attacks:          MonsterAttacks;
    rageRepeat:       RageRepeat;
    tripleCharge?:    boolean;
}

export interface MonsterAttacks {
    lunge:     BackPress;
    breath:    BackPress;
    stamp:     Stamp;
    roar:      RoarClass;
    press:     BackPress;
    backstep:  LandClass;
    tailSpin:  { [key: string]: number | null };
    charge:    BackPress;
    backPress: BackPress;
}

export interface MonsterElement {
    id:                string;
    tailItem?:         string;
    def?:              string;
    name:              string;
    species:           string;
    icon:              string;
    battleReady:       boolean;
    bio:               string;
    carveItems?:       string[];
    movieReady?:       boolean;
    appearance?:       Appearance;
    ecology?:          Ecology;
    carveRates?:       { [key: string]: number };
    speciesLabel?:     boolean;
    duo?:              string[];
    hpScale?:          number;
    clashScale?:       number;
    night?:            boolean | string;
    hidden?:           boolean;
    stage?:            string;
    stagger?:          boolean;
    difficulties?:     Difficulty[];
    superhard?:        string[];
    spawns?:           Array<number[]>;
    bgm?:              string;
    infight?:          number;
    alwaysRage?:       boolean;
    immuneAttackDown?: boolean;
    power?:            number;
    bookAs?:           string;
    sizes?:            number[];
    infightPair?:      string[];
    bgmPriority?:      BgmPriority[];
    clearBonus?:       string;
    items?:            Items;
    unlockHallBgm?:    UnlockHallBgm;
    fenceFire?:        boolean;
    skipMovie?:        boolean;
    onlyCharacter?:    string;
    targetIcon?:       string;
    floor?:            string;
}

export interface Appearance {
    face:       string;
    faceHurt:   string;
    skin:       number;
    hair:       SuzukiHair;
    scales:     string;
    throatFlow: boolean;
}

export interface BgmPriority {
    id:  string;
    bgm: string;
}

export type Difficulty = "hard" | "normal";

export interface Ecology {
    titleImage: string;
    roarVoice:  string;
}

export interface Items {
    heals:   number;
    flashes: number;
}

export interface UnlockHallBgm {
    id:    string;
    label: string;
}

export interface Naokimura {
    maxHP:            number;
    radius:           number;
    hurtRadius:       number;
    speed:            number;
    turnSpeed:        number;
    detectRange:      number;
    flinchDamage:     number;
    flinchTime:       number;
    blood:            number;
    carves:           number;
    tailCarves:       number;
    rage:             Rage;
    down:             BokuhidevilDown;
    flash:            BokuhidevilFlash;
    stun:             Stun;
    headZone:         HeadZone;
    backstepPressure: number;
    closeRange:       number;
    meleeStreak:      number;
    backstepCooldown: number;
    parts:            Part[];
    attacks:          NaokimuraAttacks;
    rageRepeat:       RageRepeat;
}

export interface NaokimuraAttacks {
    lunge:     BackPress;
    breath:    { [key: string]: number | null };
    stamp:     Stamp;
    roar:      RoarClass;
    press:     RoarClass;
    backstep:  PurpleBackstep;
    tailSpin:  { [key: string]: number | null };
    charge:    { [key: string]: number | null };
    backPress: BackPress;
    pounce:    { [key: string]: number };
    dash:      AttacksDash;
    feint:     Feint;
    thunder:   Thunder;
    tailSlam:  { [key: string]: number };
    bound:     RoarClass;
}

export interface PurpleBackstep {
    windup:       number;
    active:       number;
    recovery:     number;
    distance:     number;
    rageDistance: number;
    height:       number;
}

export interface AttacksDash {
    minRange:   number;
    startRange: number;
    windup:     number;
    trackRatio: number;
    active:     number;
    recovery:   number;
    hops:       number[];
    hopSpeed:   number;
    hopTime:    number[];
    hopGap:     number;
    keep:       number[];
    anywhere:   boolean;
    pounceSkip: number;
    cooldown:   number;
    firstDelay: number;
    orbFuse:    number;
    orbRadius:  number;
    orbDamage:  number;
}

export interface Feint {
    minRange:    number;
    startRange:  number;
    windup:      number;
    trackRatio:  number;
    active:      number;
    recovery:    number;
    hops:        number;
    hopTime:     number;
    hopGap:      number;
    hopDistance: number[];
    keep:        number[];
    pounceSkip:  number;
    cooldown:    number;
    firstDelay:  number;
}

export interface Thunder {
    minRange:   number;
    startRange: number;
    windup:     number;
    trackRatio: number;
    delay:      number;
    gap:        number;
    count:      number;
    rageExtra:  number;
    spread:     number[];
    radius:     number;
    damage:     number;
    recovery:   number;
    cooldown:   number;
    firstDelay: number;
}

export interface Player {
    maxHP:             number;
    maxStamina:        number;
    staminaRegen:      number;
    staminaRegenDelay: number;
    moveSpeed:         number;
    runSpeed:          number;
    demonRunSpeed:     number;
    turnSpeed:         number;
    radius:            number;
    draw:              Draw;
    sheathe:           Sheathe;
    carve:             Carve;
    sleep:             Sleep;
    roarStun:          number;
    redRegen:          number;
    redRatio:          number;
    down:              PlayerDown;
    pinned:            Pinned;
    charge:            PlayerCharge;
    slash:             { [key: string]: number };
    dodge:             Dodge;
    heal:              Heal;
    flash:             PlayerFlash;
    hurt:              Hurt;
}

export interface Carve {
    time:  number;
    range: number;
}

export interface PlayerCharge {
    levelTimes:       number[];
    damage:           number[];
    chainWindow:      number;
    stageMultipliers: number[];
    chainDelay:       number;
    final:            Final;
    startup:          number;
    active:           number;
    hitFrom:          number;
    recovery:         number[];
    dodgeCancel:      number;
    range:            number;
    halfAngle:        number;
    reach:            number;
    aimTurnSpeed:     number;
    aimMaxAngle:      number;
}

export interface Final {
    first:        number[] | null;
    second:       number[];
    end:          number;
    damage:       number[];
    jump:         number[];
    jumpHeight:   number;
    jumpDistance: number;
    partial?:     Final;
    spin?:        number[];
}

export interface Dodge {
    stamina?:   number;
    duration:   number;
    distance:   number;
    invincible: number;
    recovery:   number;
}

export interface PlayerDown {
    threshold: number;
    time:      number;
    minTime:   number;
    getup:     number;
    knockback: number;
}

export interface Draw {
    time: number;
}

export interface PlayerFlash {
    count:     number;
    throwTime: number;
    release:   number;
    fuse:      number;
    distance:  number;
    height:    number;
}

export interface Heal {
    count:     number;
    amount:    number;
    drawTime:  number;
    drinkTime: number;
    poseTime:  number;
}

export interface Hurt {
    stunTime:        number;
    knockback:       number;
    invincibleAfter: number;
}

export interface Pinned {
    damage:   number;
    interval: number;
    mash:     number;
}

export interface Sheathe {
    time:      number;
    moveSpeed: number;
}

export interface Sleep {
    duration:         number;
    damageMultiplier: number;
}

export interface Quest {
    clearMessageTime: number;
    resultNoticeTime: number;
    resultDelay:      number;
    carveItem:        string;
    carveMessageTime: number;
}

export type RecordVersion = "1.1.6" | "1.1.3" | "1.1.0" | "1.1.2";

export interface Render {
    maxPixelRatio: number;
    sunDirection:  number[];
}

export interface SilverOutfits {
    suzuki: SilverOutfitsSuzuki;
}

export interface SilverOutfitsSuzuki {
    name:          string;
    weapon:        string;
    icon:          string;
    skills:        string[];
    face:          string;
    faceHurt:      string;
    faceDemon:     string;
    skin:          number;
    kv:            null;
    voices:        SuzukiVoices;
    outfit:        DokataOutfit;
    hair:          SuzukiHair;
    outfitName:    string;
    specialOutfit: boolean;
    preset:        boolean;
    copyOf:        string;
    skinTexture:   SkinTexture;
}

export interface SkinTexture {
    normal: string;
    demon:  string;
    size:   number;
}

export interface Stage {
    width:      number;
    depth:      number;
    edgeMargin: number;
    hut:        Hut;
    wide:       Wide;
    mat:        Mat;
    spawn:      Spawn;
}

export interface Hut {
    x:     number;
    z:     number;
    w:     number;
    d:     number;
    h:     number;
    doorZ: number;
}

export interface Mat {
    x: number;
    z: number;
}

export interface Spawn {
    player:  Mat;
    monster: Mat;
}

export interface Wide {
    width:  number;
    depth:  number;
    hut:    Hut;
    spawn:  Spawn;
    second: Mat;
}

export interface TadokorosRare {
    maxHP:            number;
    radius:           number;
    hurtRadius:       number;
    speed:            number;
    turnSpeed:        number;
    detectRange:      number;
    flinchDamage:     number;
    flinchTime:       number;
    blood:            number;
    carves:           number;
    tailCarves:       number;
    rage:             Rage;
    down:             BokuhidevilDown;
    flash:            BokuhidevilFlash;
    stun:             Stun;
    headZone:         HeadZone;
    backstepPressure: number;
    closeRange:       number;
    meleeStreak:      number;
    backstepCooldown: number;
    parts:            Part[];
    attacks:          TadokorosRareAttacks;
    rageRepeat:       RageRepeat;
    power:            number;
    pinMash:          number;
    rageBlood:        number;
    metalBlood:       boolean;
    noIgnoreHitzone:  boolean;
    rareZones:        RareZones;
    zoneRates:        ZoneRates;
}

export interface TadokorosRareAttacks {
    lunge:     BackPress;
    breath:    BackPress;
    stamp:     Stamp;
    roar:      RoarClass;
    press:     BackPress;
    backstep:  LandClass;
    tailSpin:  { [key: string]: number | null };
    charge:    BackPress;
    backPress: BackPress;
    eyeBeam:   BackPress;
}

export interface RareZones {
    base:   number;
    down:   number;
    broken: number;
}

export interface Weapons {
    lance:       Lance;
    gunlance:    Gunlance;
    slashaxe:    Slashaxe;
    tachi:       Tachi;
    greatsword:  Greatsword;
    hammer:      Hammer;
    dual:        Dual;
    bow:         Bow;
    swordshield: Swordshield;
    pistol:      Pistol;
}

export interface Bow {
    label:           string;
    sfx:             BowSfx;
    attr:            string;
    walk:            number;
    chargeWalk:      number;
    levelTimes:      number[];
    chargeDrain:     number;
    coat:            Coat;
    damage:          number[];
    spread:          Array<number[]>;
    recover:         number;
    step:            Dodge;
    stepWindow:      number;
    stepKeep:        number;
    shot:            Shot;
    comboGrace:      number;
    rapidMultiplier: number;
    rapidDamageCap:  number;
    combo:           BowCombo[];
    arrow:           Arrow;
    falloff:         Falloff;
}

export interface Arrow {
    speed: number;
    life:  number;
    range: number;
}

export interface Coat {
    bins:      Bins;
    hits:      number;
    paralysis: number;
    lock:      number;
    poison:    Poison;
    blast:     CoatBlast;
}

export interface Bins {
    para:   number;
    sleep:  number;
    poison: number;
    blast:  number;
}

export interface CoatBlast {
    damage: number;
    attr:   string;
    radius: number;
}

export interface BowCombo {
    id:     string;
    name:   string;
    total:  number;
    fire:   number;
    count:  number;
    gap:    number;
    damage: number;
    cost:   number;
}

export interface Falloff {
    near:  number;
    far:   number;
    nearK: number;
    midK:  number;
    farK:  number;
}

export interface BowSfx {
    shot: string;
    draw: string;
    hit:  string;
    wall: string;
}

export interface Shot {
    id:     string;
    name:   string;
    total:  number;
    fire:   number;
    follow: number;
}

export interface Dual {
    label:      string;
    sfx:        DualSfx;
    attr:       string;
    walk:       number;
    demonSlide: Dodge;
    justEvade:  JustEvade;
    range:      number;
    halfAngle:  number;
    reach:      number;
    comboGrace: number;
    demonDrain: number;
    demonMin:   number;
    beast:      Beast;
    enter:      Enter;
    combo:      Enter[];
    demonCombo: Enter[];
    rush:       DualRush;
    frenzy:     Frenzy;
}

export interface Beast {
    max:        number;
    gain:       number;
    mult:       number;
    hits:       number;
    attackCost: number;
    dodgeCost:  number;
    drain:      number;
}

export interface Enter {
    id:     string;
    name:   string;
    total:  number;
    hits:   EnterHit[];
    whiff?: boolean;
}

export interface EnterHit {
    at:         number[];
    damage:     number;
    stop:       number;
    fx:         number;
    halfAngle?: number;
    gain?:      number;
    round?:     boolean;
}

export interface Frenzy {
    fullStamina: number;
    id:          string;
    name:        string;
    minStamina:  number;
    tired:       number;
    rushTime:    number;
    orbitSpeed:  number;
    orbitGap:    number;
    leap:        number;
    dash:        number;
    total:       number;
    hits:        FrenzyHit[];
}

export interface FrenzyHit {
    at:         number[];
    damage:     number;
    stop:       number;
    fx:         number;
    halfAngle?: number;
    range?:     number;
    reach?:     number;
    stun?:      number;
    gain?:      number;
    round?:     boolean;
}

export interface JustEvade {
    window:   number;
    duration: number;
    flash:    number;
}

export interface DualRush {
    id:    string;
    name:  string;
    total: number;
    cost:  number;
    hits:  RushHit[];
}

export interface RushHit {
    at:               number[];
    damage:           number;
    displayDecimals?: number;
    ignoreHitzone?:   boolean;
    stop:             number;
    fx:               number;
}

export interface DualSfx {
    demon: string;
    burst: string;
    hit:   string;
    hit2:  string;
    swing: string;
}

export interface Greatsword {
    label: string;
    sfx:   GreatswordSfx;
    guard: GreatswordGuard;
}

export interface GreatswordGuard {
    active:        number;
    halfAngle?:    number;
    slide:         number;
    hitTime:       number;
    counterWindow: number;
    walk?:         number;
}

export interface GreatswordSfx {
    hit:   string;
    slash: string;
}

export interface Gunlance {
    label:      string;
    attr:       string;
    walk:       number;
    range:      number;
    reach:      number;
    halfAngle:  number;
    comboGrace: number;
    guard:      GreatswordGuard;
    step:       Dodge;
    blast:      GunlanceBlast;
    tame:       Tame;
    sfx:        GunlanceSfx;
    combo:      CounterElement[];
    counter:    CounterElement;
}

export interface GunlanceBlast {
    charge:   number;
    recovery: number;
    secondAt: number;
    damage:   number[];
    radius:   number;
    recoil:   Recoil;
}

export interface Recoil {
    distance: number;
    duration: number;
}

export interface CounterElement {
    id:       string;
    name:     string;
    total:    number;
    hits?:    ThrowHit[];
    release?: number;
}

export interface ThrowHit {
    at:      number[];
    damage:  number;
    stop:    number;
    fx:      number;
    blast?:  boolean;
    radius?: number;
}

export interface GunlanceSfx {
    hit:    string;
    swing:  string;
    boom:   string;
    charge: string;
}

export interface Tame {
    need:   number;
    charge: number;
    mult:   number;
}

export interface Hammer {
    label:         string;
    sfx:           HammerSfx;
    attr:          string;
    walk:          number;
    chargeWalk:    number;
    range:         number;
    halfAngle:     number;
    reach:         number;
    levelTimes:    number[];
    chargeDrain:   number;
    comboGrace:    number;
    moveThreshold: number;
    whiffRecovery: number;
    bounceRecover: number;
    combo:         Enter[];
    release:       WildEnd[];
    binjou:        Binjou;
    slam:          Slam[];
    spin:          Spin;
    upswing:       Enter;
}

export interface Binjou {
    id:        string;
    name:      string;
    windup:    number;
    leap:      number;
    turns:     number;
    turn:      number;
    spin0:     number;
    spin1:     number;
    slamAt:    number;
    total:     number;
    maxHold:   number;
    arc:       number;
    dist:      number;
    tapAt:     number;
    levels:    number[];
    levelMult: number[];
    hits:      FrenzyHit[];
}

export interface WildEnd {
    id:    string;
    name:  string;
    total: number;
    hits:  WildEndHit[];
    step?: DashElement[] | DashElement;
}

export interface WildEndHit {
    at:         number[];
    damage:     number;
    stop:       number;
    fx:         number;
    stun?:      number;
    reach?:     number;
    halfAngle?: number;
    gain?:      number;
}

export interface DashElement {
    dist: number;
    from: number;
    to:   number;
}

export interface HammerSfx {
    hit:     string;
    hitRate: number;
    swing:   string;
}

export interface Slam {
    id:    string;
    stage: number;
    total: number;
    hits:  FrenzyHit[];
}

export interface Spin {
    id:           string;
    name:         string;
    prep:         number;
    turns:        Turn[];
    rest:         number;
    speed:        number;
    steer:        number;
    upswingAfter: number;
}

export interface Turn {
    time:     number;
    damage:   number;
    stop:     number;
    fx:       number;
    big?:     boolean;
    hitFrom?: number;
}

export interface Lance {
    label:            string;
    attr:             string;
    damageTaken:      number;
    walk:             number;
    range:            number;
    reach:            number;
    halfAngle:        number;
    comboGrace:       number;
    finisherRecovery: number;
    guard:            GreatswordGuard;
    step:             Dodge;
    rush:             LanceRush;
    sfx:              LanceSfx;
    combo:            Enter[];
    sweep:            Sweep;
    counter:          Enter;
}

export interface LanceRush {
    start:           number;
    startCost:       number;
    drain:           number;
    speed:           number;
    turnRate:        number;
    turnResponse:    number;
    contactDamage:   number;
    contactInterval: number;
}

export interface LanceSfx {
    hit:    string;
    swing:  string;
    stroke: string;
}

export interface Sweep {
    id:    string;
    name:  string;
    total: number;
    hits:  FrenzyHit[];
}

export interface Pistol {
    damageTaken: number;
    label:       string;
    sfx:         PistolSfx;
    attr:        string;
    walk:        number;
    burst:       Burst;
    arrow:       Arrow;
    falloff:     Falloff;
    ammo:        number;
    yotsun:      Yotsun;
    reload:      Reload;
    step:        Dodge;
    stepWindow:  number;
    special:     Special;
    blast:       PistolBlast;
}

export interface PistolBlast {
    id:     string;
    name:   string;
    total:  number;
    fireAt: number;
    damage: number;
    zoom:   Array<number[]>;
    spread: Array<number[]>;
    speed:  number;
    turn:   number[];
    life:   number;
}

export interface Burst {
    id:     string;
    name:   string;
    total:  number;
    fire:   number[];
    damage: number[];
    ready:  number;
    walk:   number;
}

export interface Reload {
    time: number;
    walk: number;
}

export interface PistolSfx {
    shot:       string;
    shotVolume: number;
    draw:       string;
    shell:      string;
    reload:     string;
    charge:     string;
    hit:        string;
    wall:       string;
    boom:       string;
}

export interface Special {
    holdWalk:   number;
    throw:      CounterElement;
    distance:   number[];
    pitch:      number[];
    flight:     number[];
    damage:     number;
    radius:     number;
    selfDamage: number;
    stock:      number;
    refill:     number;
    life:       number;
    maxPlaced:  number;
    trigger:    number;
}

export interface Yotsun {
    max:  number;
    gain: number;
    add:  number;
    cap:  number;
    mult: number;
}

export interface Slashaxe {
    label:       string;
    attr:        string;
    damageTaken: number;
    walk:        number;
    axeWalk:     number;
    swordWalk:   number;
    range:       number;
    reach:       number;
    halfAngle:   number;
    comboGrace:  number;
    step:        Dodge;
    slash:       Slash;
    awaken:      Awaken;
    highOutput:  HighOutput;
    blast:       SlashaxeBlast;
    sfx:         SlashaxeSfx;
    axeCombo:    ToAxe[];
    wild:        Wild;
    wildEnd:     WildEnd;
    swordCombo:  ToAxe[];
    zsd:         Zsd;
    offsetHold:  OffsetHold;
    offset:      Offset;
    aiki:        Aiki;
    toSword:     ToAxe;
    toAxe:       ToAxe;
}

export interface Aiki {
    id:      string;
    name:    string;
    total:   number;
    blastAt: number;
    hits:    FrenzyHit[];
    step:    DashElement[];
}

export interface Awaken {
    max:          number;
    gain:         number;
    decayDelay:   number;
    decayRate:    number;
    highDuration: number;
    blinkAt:      number;
}

export interface ToAxe {
    id:      string;
    name:    string;
    chainAt: number;
    total:   number;
    hits:    EnterHit[];
    step:    DashElement[];
    zoom?:   Array<number[]>;
}

export interface SlashaxeBlast {
    recoil: Recoil;
}

export interface HighOutput {
    damage: number;
    radius: number;
}

export interface Offset {
    id:         string;
    name:       string;
    total:      number;
    successEnd: number;
    offset:     number[];
    hits:       FrenzyHit[];
    step:       DashElement[];
    zoom:       Array<number[]>;
}

export interface OffsetHold {
    id:      string;
    name:    string;
    total:   number;
    minHold: number;
    maxHold: number;
    drain:   number;
    hits:    any[];
}

export interface SlashaxeSfx {
    hit:      string;
    swordHit: string;
    zsdTick:  string;
    morph:    string;
    swing:    string;
    stroke:   string;
    boom:     string;
    charge:   string;
}

export interface Slash {
    max:         number;
    start:       number;
    axeGain:     number;
    swordCost:   number;
    morphMin:    number;
    toAxeGain:   number;
    sheatheGain: number;
}

export interface Wild {
    id:         string;
    name:       string;
    total:      number;
    drain:      number;
    minStamina: number;
    minLoops:   number;
    sfx:        WildSfx;
    hits:       FrenzyHit[];
}

export interface WildSfx {
    swing: string;
    hit:   string;
}

export interface Zsd {
    id:           string;
    name:         string;
    total:        number;
    clingDur:     number;
    tickInterval: number;
    mashBoost:    number;
    maxTicks:     number;
    tickDamage:   number;
    finishDamage: number;
    recover:      number;
    hits:         FrenzyHit[];
    step:         DashElement[];
}

export interface Swordshield {
    label:         string;
    sfx:           SwordshieldSfx;
    attr:          string;
    suzen:         Suzen;
    speed:         number;
    walk:          number;
    range:         number;
    halfAngle:     number;
    reach:         number;
    chain:         number;
    tap:           number;
    endLag:        number;
    guardReturn:   number;
    counterWindow: number;
    combo:         SwordshieldCombo[];
    back:          Back;
    guardSlash:    WildEnd;
    bind:          Bind;
    guard:         SwordshieldGuard;
}

export interface Back {
    id:         string;
    name:       string;
    speed:      number;
    total:      number;
    cost:       number;
    invincible: number[];
    hits:       FrenzyHit[];
    step:       DashElement[];
    jump:       Array<number[]>;
    zoom:       number;
}

export interface Bind {
    id:      string;
    name:    string;
    speed:   number;
    noChain: boolean;
    total:   number;
    throwAt: number;
    wrap:    number[];
    yank:    number;
    damage:  number;
    stop:    number;
    range:   null;
    hits:    any[];
    step:    DashElement[];
    pull:    number;
    drag:    number;
}

export interface SwordshieldCombo {
    id:       string;
    name:     string;
    total:    number;
    hits:     FrenzyHit[];
    step:     DashElement[];
    lockEnd?: boolean;
}

export interface SwordshieldGuard {
    active:     number;
    halfAngle:  number;
    reduce:     number;
    staminaMin: number;
    staminaK:   number;
    stun:       number;
    walk:       number;
    zoom:       number;
}

export interface SwordshieldSfx {
    swing: string;
    hits:  string[];
    back:  string;
    bind:  string[];
}

export interface Suzen {
    duration: number;
    cooldown: number;
    first:    number;
    mult:     number;
}

export interface Tachi {
    damageTaken:       number;
    label:             string;
    sfx:               TachiSfx;
    speed:             number;
    attr:              string;
    walk:              number;
    range:             number;
    halfAngle:         number;
    reach:             number;
    comboGrace:        number;
    combo:             WildEnd[];
    moveSpin:          MoveSpin;
    mikiri:            Mikiri;
    counter:           TachiCounter;
    spirit:            Spirit[];
    spiritDamageMult:  number;
    roundDamageMult:   number;
    round:             Round;
    kabuto:            Kabuto;
    roundMissRecovery: number;
    gauge:             Gauge;
    levels:            Level[];
}

export interface TachiCounter {
    id:      string;
    name:    string;
    total:   number;
    speed:   number;
    hits:    any[];
    clash:   number;
    dash:    number[];
    pass:    number;
    slashes: number[];
    damage:  number[];
    stop:    number[];
    fx:      number[];
    turn:    number[];
}

export interface Gauge {
    max:        number;
    decayDelay: number;
    decayRate:  number;
}

export interface Kabuto {
    id:           string;
    name:         string;
    total:        number;
    speed:        number;
    minLevel:     number;
    thrustEnd:    number;
    missRecovery: number;
    rise:         number;
    apex:         number;
    landAt:       number;
    hits:         FrenzyHit[];
    cuts:         Cut[];
    range:        number;
    halfAngle:    number;
    levelK:       number[];
    dash:         DashElement;
    hop:          DashElement;
    airY:         number;
    armorK:       number;
    airTurn:      number;
    jump:         Array<number[]>;
}

export interface Cut {
    at:     number;
    y:      number;
    damage: number;
    stop:   number;
    fx:     number;
}

export interface Level {
    name: string;
    mult: number;
    time: number | null;
}

export interface Mikiri {
    id:           string;
    name:         string;
    total:        number;
    speed:        number;
    guard:        number[];
    failRecovery: number;
    hits:         any[];
    step:         DashElement[];
    sheatheAt:    number;
    zoom:         Array<number[]>;
}

export interface MoveSpin {
    id:         string;
    name:       string;
    total:      number;
    comboStage: number;
    hits:       FrenzyHit[];
    step:       DashElement[];
}

export interface Round {
    id:           string;
    name:         string;
    total:        number;
    cost:         number;
    sheathe:      boolean;
    sheatheSound: number;
    finaleAt:     number;
    hits:         EnterHit[];
    step:         DashElement[];
}

export interface TachiSfx {
    hit:         string;
    hit2:        string;
    swing:       string;
    counterDash: string;
}

export interface Spirit {
    id:            string;
    name:          string;
    total:         number;
    cost:          number;
    hits:          FrenzyHit[];
    step:          DashElement[];
    sheathe?:      boolean;
    sheatheSound?: number;
    finaleAt?:     number;
}

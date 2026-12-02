import { game, type Sprite } from '../engine.js';
import { bindLiveActions, awardRoom, awardVictory, raid, saveRaid, saveSettings } from '../raid.js';
import { EXIT, ROOM_BOUNDS, ROOMS, type GuardKind, type GuardPlacement, type Point, type Rect, type RoomSpec } from '../rooms.js';
import { LEVELS } from '../config/levels.js';
import { roomName, t } from '../i18n.js';

let clearPlay = (): void => {};

type MechColor = 'red' | 'yellow' | 'green' | 'blue';
type MechData = { color: MechColor; cooldown: number; phase: number };
type GuardData = {
    kind: GuardKind;
    hp: number;
    maxHp: number;
    timer: number;
    flash: number;
    axis: 'x' | 'y';
    origin: number;
    span: number;
    direction: number;
    touchCooldown: number;
    exposed: boolean;
    phase: number;
    chargeTarget: number;
    weavePhase: number;
    weaveDirection: number;
    patrolAxis: 'x' | 'y';
    patrolSpan: number;
    patrolSpeed: number;
    // Tank
    shieldTimer: number;
    // Sniper
    sniperRange: number;
    sniperFireInterval: number;
    // Stealth
    stealthAlpha: number;
    stealthVisible: boolean;
    // Mini-boss
    miniBossPhase: number;
    miniBossTimer: number;
};
type ShotData = { friendly: boolean; vx: number; vy: number; damage: number };
type PickupKind = 'treasure' | 'spare' | 'rapid-fire' | 'multi-shot' | 'shield' | 'slow' | 'marker' | 'fireline';
type PickupData = { kind: PickupKind; value: number; duration?: number };
type Follower = {
    mech: Sprite<MechData>;
    agent: ReturnType<typeof game.steering.spawn2d>;
    target: Point;
};

const COLORS: MechColor[] = ['red', 'yellow', 'green', 'blue'];
const FIRE_RANGE = 370;
const PLAYER_BOLT_SPEED = 620;
const ALIEN_BOLT_SPEED = 255;
const BASE_FIRE_INTERVAL = 0.72;
const FIRE_UPGRADE_STEP = 0.11;
const SURVIVOR_START: Point = { x: 360, y: 1080 };
const MECH_VISUAL_SCALE = 1.2;
const SPITTER_VOLLEY_COUNT = 3;
const SPITTER_VOLLEY_SPREAD = 0.46;
const STRIKER_SPEED = 120;
const STRIKER_FIRE_INTERVAL = 1.6;
const STRIKER_RANGE = 300;
const WEAVER_SPEED = 95;
const WEAVER_AMPLITUDE = 100;
const WEAVER_FIRE_INTERVAL = 2.0;
const WEAVER_RANGE = 350;
const PREDICTIVE_LEAD_TIME = 0.5;
const TEMP_FIRE_INTERVAL_STEP = 0.12;
const MAX_TEMP_BONUS_LEVEL = 3;
// Combo system
const COMBO_TIMEOUT = 3.0;
const COMBO_MULTIPLIER_MAX = 5;
// Shield pickup
const SHIELD_DURATION = 8.0;
// Slow-mo pickup
const SLOW_DURATION = 5.0;
// Fire line pickup
const FIRELINE_DURATION = 6.0;
const FIRELINE_DAMAGE = 1;
const FIRELINE_INTERVAL = 0.3;
// Moving wall
const WALL_MOVE_SPEED = 60;
const WALL_MOVE_AMPLITUDE = 80;

function tagged<T extends Record<string, unknown>>(tag: string): Iterable<Sprite<T>>
{
    return game.roster.tagged(tag) as Iterable<Sprite<T>>;
}

function distance(ax: number, ay: number, bx: number, by: number): number
{
    return Math.hypot(bx - ax, by - ay);
}

function addWall(rect: Rect, texture: 'wall' | 'pillar' = 'wall'): void
{
    game.spawn({
        id: texture,
        texture,
        x: rect.x + rect.w / 2,
        y: rect.y + rect.h / 2,
        width: rect.w,
        height: rect.h,
        layer: 'world',
        tags: ['wall'],
        collide: { shape: 1 },
    });
}

function guardTexture(kind: GuardKind): string
{
    if (kind === 'boss') return 'boss';
    if (kind === 'mini-boss') return 'mini-boss';
    if (kind === 'spitter') return 'spitter';
    if (kind === 'striker') return 'striker';
    if (kind === 'weaver') return 'weaver';
    if (kind === 'tank') return 'tank';
    if (kind === 'sniper') return 'sniper';
    if (kind === 'stealth') return 'stealth';
    if (kind === 'blinker') return 'blinker';
    return 'roller';
}

function guardHealth(kind: GuardKind): number
{
    if (kind === 'boss') return 26;
    if (kind === 'mini-boss') return 15;
    if (kind === 'blinker') return 3;
    if (kind === 'spitter') return 3;
    if (kind === 'striker') return 2;
    if (kind === 'weaver') return 2;
    if (kind === 'tank') return 6;
    if (kind === 'sniper') return 2;
    if (kind === 'stealth') return 2;
    return kind === 'mini-roller' ? 1 : 2;
}

function guardPoints(kind: GuardKind): number
{
    if (kind === 'boss') return 500;
    if (kind === 'mini-boss') return 200;
    if (kind === 'spitter') return 100;
    if (kind === 'striker') return 75;
    if (kind === 'weaver') return 75;
    if (kind === 'tank') return 80;
    if (kind === 'sniper') return 80;
    if (kind === 'stealth') return 75;
    if (kind === 'roller') return 75;
    if (kind === 'mini-roller') return 25;
    return 50;
}

function setRoomBackground(room: RoomSpec): void
{
    const colors = {
        outer: ['#53677e', '#92a7b6'],
        reactor: ['#152d45', '#296078'],
        vault: ['#322342', '#69445e'],
    } as const;
    const [top, bottom] = colors[room.theme];
    game.background.gradient(top, bottom);
    addWall({ x: 0, y: -16000, w: 40, h: 32000 });
    addWall({ x: 680, y: -16000, w: 40, h: 32000 });
    for (const pillar of room.pillars) addWall(pillar, 'pillar');
}

export const Play = {
    name: 'play',
    enter(): void {
        const roomNumber = raid.room;
        const room = ROOMS[roomNumber - 1];
        if (!room) throw new Error(`Unknown Pocket Squad room: ${roomNumber}`);
        const levelConfig = LEVELS[roomNumber];
        if (!levelConfig) throw new Error(`Unknown level config: ${roomNumber}`);

        let sectionSpacing = levelConfig.sectionSpacing;
        let activationDistance = levelConfig.activationDistance;
        let hpMultiplier = levelConfig.hpMultiplier;
        let speedMultiplier = levelConfig.speedMultiplier;
        let fireRateMultiplier = levelConfig.fireRateMultiplier;

        game.camera.x = game.screen.width / 2;
        game.camera.y = game.screen.height / 2;
        game.camera.zoom = 1;
        game.rig.follow(null);
        game.rig.bounds(null);
        game.rig.deadzone = 0;
        game.rig.smoothing = 0.15;
        game.rig.offset = { x: 0, y: 0 };

        let roomLoot = 0;
        let formationSpread = 46;
        let pulseTime = 0;
        let bubbleActive = raid.bubble;
        let ending = false;
        let bonusSpawned = false;
        let enemyPoints = 0;
        let bonusFireLevel = 0;
        let bonusShotLevel = 0;
        const scrollsPerLevel = levelConfig.scrolls;
        const levelTop = ROOM_BOUNDS.top - scrollsPerLevel * sectionSpacing;
        // Wave system
        const totalWaves = levelConfig.waves;
        let currentWave = 0;
        let waveSpawned = false;
        let wavePauseTimer = 0;
        let waveLabel2: ReturnType<typeof game.text> | null = null;
        // Combo system
        let comboCount = 0;
        let comboTimer = 0;
        let comboMultiplier = 1;
        // Shield pickup
        let shieldActive = false;
        let shieldTimer = 0;
        // Slow-mo pickup
        let slowActive = false;
        let slowTimer = 0;
        // Fire line pickup
        let firelineActive = false;
        let firelineTimer = 0;
        let firelineCooldown = 0;
        // Moving walls
        let movingWalls: Sprite[] = [];
        let bossCore: Sprite | null = null;
        let stopTheme = game.sound.loop('theme');
        let leaderFacing = -Math.PI / 2;
        let door: Sprite | null = null;
        let marker: Sprite | null = null;
        let roomLabel: ReturnType<typeof game.text>;
        let mechLabel: ReturnType<typeof game.text>;
        let treasureLabel: ReturnType<typeof game.text>;
        let scoreLabel: ReturnType<typeof game.text>;
        let bubbleLabel: ReturnType<typeof game.text>;
        let waveLabel: ReturnType<typeof game.text>;
        let doorHint: ReturnType<typeof game.text>;
        let exitSign: ReturnType<typeof game.text>;
        const mechs: Sprite<MechData>[] = [];
        const followers: Follower[] = [];
        let floorTiles: Sprite[] = [];
        let floorCenterY = SURVIVOR_START.y;

        game.steering.agents2d.clear();
        game.collide.continuous = true;
        setRoomBackground(room);
        game.collide.solid('mech', 'wall');
        // Giant exit door with full-width walls
        door = game.spawn({
            id: 'exit-door',
            texture: 'exit-door-open',
            x: EXIT.x,
            y: levelTop + 65,
            layer: 'world',
            tags: ['door'],
            scale: 1.5,
            collide: { shape: 0, radius: 60 },
        });
        // Full-width wall with gap for door
        addWall({ x: 0, y: levelTop + 65 - 100, w: 260, h: 200 });
        addWall({ x: 420, y: levelTop + 65 - 100, w: 260, h: 200 });
        // Pillars on sides
        addWall({ x: 250, y: levelTop + 65 - 100, w: 20, h: 200 });
        addWall({ x: 410, y: levelTop + 65 - 100, w: 20, h: 200 });

        function refreshFloor(centerY: number): void
        {
            for (const tile of floorTiles) tile.destroy();
            floorTiles = [];
            floorCenterY = centerY;
            const firstRow = Math.floor((centerY - 1400) / 80);
            const lastRow = Math.ceil((centerY + 1400) / 80);
            for (let row = firstRow; row <= lastRow; row++) {
                for (let col = 0; col < 8; col++) {
                    floorTiles.push(game.spawn({
                        id: `floor-${room.theme}`,
                        texture: `tile-${room.theme}`,
                        x: 80 + col * 80,
                        y: row * 80,
                        layer: 'floor',
                    }));
                }
            }
        }

        refreshFloor(SURVIVOR_START.y);

        function spawnMech(color: MechColor, x: number, y: number): Sprite<MechData>
        {
            return game.spawn({
                id: `tinybot-${color}`,
                texture: `mech-${color}`,
                x,
                y,
                layer: 'world',
                tags: ['mech'],
                scale: MECH_VISUAL_SCALE,
                collide: { shape: 0, radius: 15 },
                data: { color, cooldown: 0.1, phase: COLORS.indexOf(color) * Math.PI / 2 },
            });
        }

        function addFollower(mech: Sprite<MechData>): void
        {
            const target = { x: mech.x, y: mech.y };
            const agent = game.steering.spawn2d({
                handle: mech,
                pos: target,
                maxSpeed: 360,
                maxForce: 1500,
                turn: false,
                behaviors: [{
                    kind: 'arrive',
                    target: () => target,
                    slowRadius: 56,
                    tolerance: 4,
                }],
            });
            followers.push({ mech, agent, target });
        }

        function spawnSquad(): void
        {
            const colors = COLORS.slice(0, Math.max(1, Math.min(4, raid.mechCount)));
            colors.forEach((color, index) => {
                const x = SURVIVOR_START.x + (index % 2 ? 30 : -30);
                const y = SURVIVOR_START.y + Math.floor(index / 2) * 32;
                const mech = spawnMech(color, index === 0 ? SURVIVOR_START.x : x, index === 0 ? SURVIVOR_START.y : y);
                mechs.push(mech);
            });
            for (const mech of mechs.slice(1)) addFollower(mech);
            raid.activeMechs = mechs.length;
        }

        function spawnGuard(placement: GuardPlacement): Sprite<GuardData> | null
        {
            const kind = placement.kind;
            const baseHp = guardHealth(kind);
            const hp = Math.ceil(baseHp * hpMultiplier);
            const axis = placement.axis ?? 'x';
            const origin = axis === 'x' ? placement.x : placement.y;

            // Handle side spawning
            let spawnX = placement.x;
            let spawnY = placement.y;
            if (placement.side === 'left') {
                spawnX = 30;
                spawnY = game.rng.int(400, 900);
            } else if (placement.side === 'right') {
                spawnX = 650;
                spawnY = game.rng.int(400, 900);
            } else if (placement.side === 'bottom') {
                spawnX = game.rng.int(100, 620);
                spawnY = ROOM_BOUNDS.bottom + 20;
            }

            // Check minimum distance from other guards (15px)
            const tooClose = visibleEnemies().some(enemy =>
                distance(enemy.x, enemy.y, spawnX, spawnY) < 15);
            if (tooClose) return null;

            // For side-spawning, set origin to spawn position for weaving
            const weaveOrigin = placement.side ? spawnX : origin;
            const guard = game.spawn({
                id: `guard-${kind}`,
                texture: guardTexture(kind),
                x: spawnX,
                y: spawnY,
                layer: 'world',
                tags: ['enemy'],
                scale: kind === 'boss' ? 1.08 : kind === 'mini-boss' ? 1.0 : 1.12,
                collide: { shape: 0, radius: kind === 'boss' ? 42 : kind === 'mini-boss' ? 32 : 21 },
                data: {
                    kind,
                    hp,
                    maxHp: hp,
                    timer: kind === 'boss'
                        ? 1.4
                        : kind === 'blinker' && roomNumber === 1
                            ? 3.6
                            : kind === 'striker'
                                ? STRIKER_FIRE_INTERVAL / fireRateMultiplier * (0.8 + game.rng.between(0, 100) / 100)
                                : kind === 'weaver'
                                    ? WEAVER_FIRE_INTERVAL / fireRateMultiplier * (0.8 + game.rng.between(0, 100) / 100)
                                    : kind === 'sniper'
                                        ? 2.5 / fireRateMultiplier
                                        : kind === 'tank'
                                            ? 3.0 / fireRateMultiplier
                                            : 1 + game.rng.between(0, 100) / 100,
                    flash: 0,
                    axis,
                    origin: weaveOrigin,
                    span: placement.span ?? 120,
                    direction: 1,
                    touchCooldown: 0,
                    exposed: false,
                    phase: 0,
                    chargeTarget: 0,
                    weavePhase: game.rng.between(0, Math.PI * 2),
                    weaveDirection: game.rng.between(0, 1) > 0.5 ? 1 : -1,
                    patrolAxis: (game.rng.int(0, 1) > 0.5 ? 'x' : 'y') as 'x' | 'y',
                    patrolSpan: game.rng.between(40, 100),
                    patrolSpeed: 40 + game.rng.between(0, 30),
                    // Tank
                    shieldTimer: 2 + game.rng.between(0, 100) / 100,
                    // Sniper
                    sniperRange: 400 + game.rng.between(0, 100) / 100 * 100,
                    sniperFireInterval: 2.5,
                    // Stealth
                    stealthAlpha: 0.3,
                    stealthVisible: false,
                    // Mini-boss
                    miniBossPhase: 0,
                    miniBossTimer: 2.0,
                },
            });
            if (kind === 'boss') {
                bossCore = game.spawn({
                    id: 'boss-core',
                    texture: 'boss-core',
                    x: placement.x,
                    y: placement.y + 24,
                    layer: 'world',
                    tags: ['boss-core'],
                    visible: false,
                });
            }
            return guard;
        }

        function spawnPickup(kind: PickupData['kind'], x: number, y: number, value: number, duration = 0): void
        {
            const textures: Record<PickupKind, string> = {
                treasure: 'treasure-chest',
                spare: 'spare-bubble',
                'rapid-fire': 'bonus-rapid-fire',
                'multi-shot': 'bonus-multi-shot',
                shield: 'bonus-shield',
                slow: 'bonus-slow',
                marker: 'bonus-marker',
                fireline: 'bonus-fireline',
            };
            const texture = textures[kind as PickupKind];
            game.spawn({
                id: `pickup-${kind}`,
                texture: texture,
                x,
                y,
                layer: 'world',
                tags: [kind],
                scale: 1.12,
                collide: { shape: 0, radius: 23 },
                data: { kind, value, duration },
            });
        }

        function spawnWave(sectionIndex: number): void
        {
            const finalBossWave = roomNumber === 8 && sectionIndex === scrollsPerLevel;
            const templateIndex = roomNumber === 8
                ? 6
                : Math.min(roomNumber - 1 + Math.floor(sectionIndex / 3), 6);
            const waveRoom = finalBossWave ? room : ROOMS[templateIndex];
            const sectionY = SURVIVOR_START.y - sectionIndex * sectionSpacing;

            // Mini-boss spawn on designated wave
            if (levelConfig.miniBossWave && sectionIndex === levelConfig.miniBossWave && !finalBossWave) {
                spawnGuard({
                    kind: levelConfig.miniBossKind as GuardKind,
                    x: 360,
                    y: sectionY - 180,
                });
            }

            for (const placement of waveRoom.guards) {
                if (placement.side) {
                    // Side-spawning enemies appear at section height
                    const transformed = sectionIndex === 0 && !finalBossWave
                        ? placement
                        : {
                            ...placement,
                            y: sectionY - 180 + game.rng.between(-100, 100),
                        };
                    spawnGuard(transformed);
                } else {
                    const transformed = sectionIndex === 0 && !finalBossWave
                        ? placement
                        : {
                            ...placement,
                            y: sectionY - 180 + (placement.y - 650) * 0.24,
                        };
                    spawnGuard(transformed);
                }
            }

            // Extra enemies from level config (per-wave reinforcements)
            if (sectionIndex > 0 && levelConfig.extraPerWave) {
                for (const extra of levelConfig.extraPerWave) {
                    for (let i = 0; i < extra.count; i++) {
                        const side = i % 3 === 0 ? 'left' : i % 3 === 1 ? 'right' : 'bottom';
                        spawnGuard({
                            kind: extra.kind as GuardKind,
                            x: 0,
                            y: 0,
                            side: side as 'left' | 'right' | 'bottom',
                        });
                    }
                }
            }

            if (sectionIndex > 0) {
                for (const pillar of waveRoom.pillars.slice(0, 2)) {
                    addWall({
                        ...pillar,
                        y: sectionY - 180 + (pillar.y - 650) * 0.24,
                    }, 'pillar');
                }
            }
        }

        function spawnMovingWalls(): void
        {
            // Add 2 moving walls that patrol horizontally
            for (let i = 0; i < 2; i++) {
                const wallY = SURVIVOR_START.y - (scrollsPerLevel / 2) * sectionSpacing + game.rng.between(-200, 200);
                const wall = game.spawn({
                    id: `moving-wall-${i}`,
                    texture: 'wall',
                    x: game.rng.int(100, 580),
                    y: wallY,
                    layer: 'world',
                    tags: ['wall', 'moving-wall'],
                    collide: { shape: 1 },
                    data: { originX: 0, phase: game.rng.between(0, Math.PI * 2), direction: i === 0 ? 1 : -1 },
                });
                movingWalls.push(wall);
            }
        }

        function spawnWaveBonuses(sectionIndex: number): void
        {
            const sectionY = sectionIndex === 0
                ? 760
                : SURVIVOR_START.y - sectionIndex * sectionSpacing - 180;
            const bonusKinds: PickupKind[] = ['rapid-fire', 'multi-shot', 'shield', 'slow', 'marker', 'fireline'];
            const count = game.rng.int(1, 3);
            for (let index = 0; index < count; index++) {
                const kind = bonusKinds[game.rng.int(0, bonusKinds.length - 1)];
                spawnPickup(kind, game.rng.int(90, 630), sectionY + game.rng.between(-180, 180), 0);
            }
            // Add spare mech pickup every 3 sections
            if (sectionIndex > 0 && sectionIndex % 3 === 0) {
                spawnPickup('spare', game.rng.int(90, 630), sectionY + game.rng.between(-100, 100), 0);
            }
        }

        for (const chest of room.chests) spawnPickup('treasure', chest.x, chest.y, game.rng.int(18, 36));
        for (const spare of room.spares) spawnPickup('spare', spare.x, spare.y, 0);
        spawnSquad();
        for (let sectionIndex = 0; sectionIndex <= scrollsPerLevel; sectionIndex++) {
            spawnWave(sectionIndex);
            spawnWaveBonuses(sectionIndex);
        }
        // Moving walls for later rooms
        if (roomNumber >= 5) spawnMovingWalls();

        marker = game.spawn({
            id: 'squad-leader-marker',
            texture: 'leader-marker',
            x: mechs[0].x,
            y: mechs[0].y,
            layer: 'floor',
            tags: ['leader-marker'],
            scale: 1.15,
        });
        game.rig.offset = { x: 0, y: -440 };
        game.rig.deadzone = { w: game.screen.width, h: 0 };
        game.rig.follow(mechs[0]);

        game.ui.pauseButton();
        game.ui.muteButton({
            anchor: 'top-right',
            x: -84,
            y: 16,
            onClick: () => {
                raid.muted = game.sound.muted;
                saveSettings();
            },
        });
        roomLabel = game.text(`${t('room').toUpperCase()} ${roomNumber}  ${roomName(roomNumber)}`, 28, 62, {
            size: 21,
            align: 'left',
            baseline: 'middle',
            color: '#ffffff',
            stroke: { color: '#202138', width: 3 },
        });
        mechLabel = game.text(`${t('mechs').toUpperCase()} ${mechs.length}`, 28, 100, {
            size: 20,
            align: 'left',
            baseline: 'middle',
            color: '#dff6ff',
            stroke: { color: '#202138', width: 3 },
        });
        treasureLabel = game.text(`${t('treasure').toUpperCase()} +0`, 240, 100, {
            size: 20,
            align: 'left',
            baseline: 'middle',
            color: '#ffe28b',
            stroke: { color: '#202138', width: 3 },
        });
        scoreLabel = game.text(`${t('score').toUpperCase()} ${raid.score}`, 420, 62, {
            size: 20,
            align: 'left',
            baseline: 'middle',
            color: '#ffffff',
            stroke: { color: '#202138', width: 3 },
        });
        bubbleLabel = game.text('', 480, 100, {
            size: 18,
            align: 'left',
            baseline: 'middle',
            color: '#8ff4de',
            stroke: { color: '#202138', width: 3 },
        });
        waveLabel = game.text('', 28, 138, {
            size: 17,
            align: 'left',
            baseline: 'middle',
            color: '#e5f4ff',
            stroke: { color: '#202138', width: 3 },
        });
        waveLabel2 = game.text('', 28, 160, {
            size: 15,
            align: 'left',
            baseline: 'middle',
            color: '#ffaa44',
            stroke: { color: '#202138', width: 3 },
        });
        doorHint = game.text('', EXIT.x, EXIT.y + 62, {
            size: 24,
            align: 'center',
            baseline: 'middle',
            color: '#ffd774',
            stroke: { color: '#202138', width: 4 },
        });
        exitSign = game.text('ВЫХОД', EXIT.x, EXIT.y - 120, {
            size: 36,
            align: 'center',
            baseline: 'middle',
            color: '#8ff4de',
            stroke: { color: '#202138', width: 5 },
        });

        const soundStep = (name: string): void => { game.sound.play(name); };

        function visibleEnemies(): Sprite<GuardData>[]
        {
            return Array.from(tagged<GuardData>('enemy'));
        }

        function hasLineOfSight(x: number, y: number, targetX: number, targetY: number): boolean
        {
            const dx = targetX - x;
            const dy = targetY - y;
            const length = Math.hypot(dx, dy);
            if (length <= 1) return true;
            const wall = game.collide.raycast(x, y, dx / length, dy / length, length, 'wall');
            return !wall || wall.dist >= length - 18;
        }

        let leaderPrevX = SURVIVOR_START.x;
        let leaderPrevY = SURVIVOR_START.y;
        let leaderVelX = 0;
        let leaderVelY = 0;

        function predictPosition(shooterX: number, shooterY: number, leadTime: number): Point
        {
            // Predict where the squad leader will be based on recent velocity
            const predX = leaderPrevX + leaderVelX * leadTime * 60;
            const predY = leaderPrevY + leaderVelY * leadTime * 60;
            // Clamp to room bounds
            return {
                x: Math.max(ROOM_BOUNDS.left, Math.min(ROOM_BOUNDS.right, predX)),
                y: Math.max(levelTop, Math.min(ROOM_BOUNDS.bottom, predY)),
            };
        }

        function fireBolt(x: number, y: number, targetX: number, targetY: number, friendly: boolean, damage = 1): void
        {
            const dx = targetX - x;
            const dy = targetY - y;
            const length = Math.max(1, Math.hypot(dx, dy));
            const speed = friendly
                ? PLAYER_BOLT_SPEED
                : ALIEN_BOLT_SPEED * (roomNumber === 1 ? 0.7 : 1);
            game.spawn({
                id: friendly ? 'mech-blaster-bolt' : 'alien-bolt',
                texture: friendly ? 'bolt-friendly' : 'bolt-alien',
                x,
                y,
                layer: 'fx',
                tags: [friendly ? 'player-shot' : 'alien-shot'],
                data: { friendly, vx: dx / length * speed, vy: dy / length * speed, damage },
            });
            soundStep(friendly ? 'shot' : 'enemyShot');
        }

        function fireVolley(
            x: number,
            y: number,
            targetX: number,
            targetY: number,
            count: number,
            spread: number,
            friendly = false,
        ): void
        {
            const base = Math.atan2(targetY - y, targetX - x);
            for (let index = 0; index < count; index++) {
                const angle = count === 1 ? base : base - spread / 2 + spread * index / (count - 1);
                fireBolt(x, y, x + Math.cos(angle) * 500, y + Math.sin(angle) * 500, friendly);
            }
        }

        function fireFan(boss: Sprite<GuardData>, count: number): void
        {
            const target = mechs[0];
            if (!target) return;
            fireVolley(boss.x, boss.y + 22, target.x, target.y, count, 0.78);
        }

        function squadCenter(): Point | null
        {
            if (mechs.length === 0) return null;
            const total = mechs.reduce((center, mech) => ({
                x: center.x + mech.x,
                y: center.y + mech.y,
            }), { x: 0, y: 0 });
            return { x: total.x / mechs.length, y: total.y / mechs.length };
        }

        function updateBoss(guard: Sprite<GuardData>, dt: number): void
        {
            if (guard.data.kind !== 'boss') return;
            guard.data.timer -= dt;
            guard.data.flash = Math.max(0, guard.data.flash - dt);
            if (guard.data.timer <= 0) {
                if (!guard.data.exposed) {
                    guard.data.exposed = true;
                    guard.data.timer = 1.8;
                    guard.data.phase += 1;
                    const count = guard.data.hp <= guard.data.maxHp / 2 ? 7 : 5;
                    fireFan(guard, count);
                    for (let index = 0; index < 2; index++) {
                        spawnGuard({
                            kind: 'mini-roller',
                            x: guard.x + (index === 0 ? -120 : 120),
                            y: guard.y + 170 + index * 75,
                            axis: 'x',
                            span: 120,
                        });
                    }
                } else {
                    guard.data.exposed = false;
                    guard.data.timer = guard.data.hp <= guard.data.maxHp / 2 ? 1.15 : 1.65;
                    // Predictive single shot at squad leader
                    const target = mechs[0];
                    if (target) {
                        const pred = predictPosition(guard.x, guard.y + 24, PREDICTIVE_LEAD_TIME);
                        fireBolt(guard.x, guard.y + 24, pred.x, pred.y, false);
                    }
                }
            }
            if (bossCore?.alive) {
                bossCore.x = guard.x;
                bossCore.y = guard.y + 24;
                bossCore.visible = guard.data.exposed;
            }
            guard.tint = guard.data.flash > 0 ? '#ff5555' : '#ffffff';
        }

        function removeGuard(guard: Sprite<GuardData>): void
        {
            const x = guard.x, y = guard.y;
            const kind = guard.data.kind;
            const isBoss = kind === 'boss';
            // Combo system
            comboCount++;
            comboTimer = COMBO_TIMEOUT;
            comboMultiplier = Math.min(COMBO_MULTIPLIER_MAX, 1 + Math.floor(comboCount / 3));
            enemyPoints += guardPoints(kind) * comboMultiplier;
            guard.destroy();
            game.particles.burst({
                x,
                y,
                count: isBoss ? 40 : 14,
                layer: 'fx',
                frame: 'particle:star',
                blend: 'add',
                speed: isBoss ? [100, 280] : [70, 190],
                lifespan: isBoss ? [0.6, 1.1] : [0.3, 0.65],
                color: isBoss ? ['#fff0a8', '#ff6685', '#8ff4de'] : ['#fff0a8', '#f282b1', '#aeea66'],
            });
            soundStep(isBoss ? 'clear' : 'pop');
            game.feel.hitstop(isBoss ? 0.12 : 0.035);
            if (isBoss) {
                if (bossCore?.alive) bossCore.destroy();
                completeVictory();
                return;
            }
            if (visibleEnemies().length === 0) spawnClearBonus();
        }

        function hitGuard(guard: Sprite<GuardData>, damage: number): void
        {
            if (!guard.alive) return;
            if (guard.data.kind === 'boss' && !guard.data.exposed) return;
            guard.data.flash = 0.13;
            if (raid.debug.oneHitGuards) guard.data.hp = 0;
            else guard.data.hp -= damage;
            if (guard.data.hp <= 0) removeGuard(guard);
            else if (guard.data.kind === 'boss') game.feel.shake(3, 0.12);
        }

        function pickTarget(mech: Sprite<MechData>): Sprite<GuardData> | null
        {
            let target: Sprite<GuardData> | null = null;
            let nearest = FIRE_RANGE;
            for (const enemy of visibleEnemies()) {
                if (enemy.data.kind === 'boss' && !enemy.data.exposed) continue;
                const range = distance(mech.x, mech.y, enemy.x, enemy.y);
                if (range < nearest && hasLineOfSight(mech.x, mech.y, enemy.x, enemy.y)) {
                    target = enemy;
                    nearest = range;
                }
            }
            return target;
        }

        function pickEnemyTarget(): Sprite<MechData> | null
        {
            if (mechs.length === 0) return null;
            // Pick a random mech to target (not always the leader)
            // Weight toward leader (40% chance) but sometimes target others
            if (mechs.length === 1) return mechs[0];
            const roll = game.rng.between(0, 99);
            if (roll < 40) return mechs[0]; // 40% target leader
            // Pick random non-leader mech
            const others = mechs.slice(1);
            return others[game.rng.between(0, others.length - 1)];
        }

        function tryFire(mech: Sprite<MechData>, dt: number): void
        {
            mech.data.cooldown = Math.max(0, mech.data.cooldown - dt);
            if (mech.data.cooldown > 0) return;
            const target = pickTarget(mech);
            if (!target) return;
            const shotCount = 1 + bonusShotLevel;
            if (shotCount === 1) fireBolt(mech.x, mech.y, target.x, target.y, true, 1);
            else fireVolley(mech.x, mech.y, target.x, target.y, shotCount, 0.3, true);
            mech.data.cooldown = Math.max(
                0.16,
                BASE_FIRE_INTERVAL
                    - raid.fasterFiring * FIRE_UPGRADE_STEP
                    - bonusFireLevel * TEMP_FIRE_INTERVAL_STEP,
            );
        }

        function addSpareMech(x: number, y: number): void
        {
            if (mechs.length >= 4) return;
            const used = new Set(mechs.map(mech => mech.data.color));
            const color = COLORS.find(candidate => !used.has(candidate));
            if (!color) return;
            const mech = spawnMech(color, x, y);
            mechs.push(mech);
            addFollower(mech);
            raid.activeMechs = mechs.length;
        }

        function removeMech(mech: Sprite<MechData>): void
        {
            if (!mech.alive || raid.debug.invincible) return;
            const x = mech.x, y = mech.y;
            game.particles.burst({
                x,
                y,
                count: 20,
                layer: 'fx',
                frame: 'particle:spark',
                blend: 'add',
                speed: [70, 200],
                lifespan: [0.3, 0.7],
                color: ['#fff3b0', '#ff7a66', '#8ff4de'],
            });
            game.feel.shake(9, 0.28);
            soundStep('hit');
            const followerIndex = followers.findIndex(follower => follower.mech === mech);
            if (followerIndex >= 0) {
                followers[followerIndex].agent.kill();
                followers.splice(followerIndex, 1);
            }
            mech.destroy();
            const index = mechs.indexOf(mech);
            if (index >= 0) mechs.splice(index, 1);
            raid.activeMechs = mechs.length;
            if (raid.debug.infiniteMechs) {
                addSpareMech(x, y);
                return;
            }
            if (mechs.length > 0) {
                const newLeaderFollower = followers.findIndex(follower => follower.mech === mechs[0]);
                if (newLeaderFollower >= 0) {
                    followers[newLeaderFollower].agent.kill();
                    followers.splice(newLeaderFollower, 1);
                }
                game.rig.follow(mechs[0]);
            } else {
                ending = true;
                game.scenes.go('gameover');
            }
        }

        function hitSquad(mech: Sprite<MechData>): void
        {
            if (!mech.alive || raid.debug.invincible) return;
            if (shieldActive) {
                shieldActive = false;
                raid.bubble = false;
                game.particles.burst({
                    x: mech.x,
                    y: mech.y,
                    count: 20,
                    layer: 'fx',
                    frame: 'particle:ring',
                    blend: 'add',
                    speed: [60, 170],
                    lifespan: [0.25, 0.5],
                    color: ['#44aaff', '#ffffff'],
                });
                soundStep('pop');
                return;
            }
            if (bubbleActive) {
                bubbleActive = false;
                raid.bubble = false;
                game.particles.burst({
                    x: mech.x,
                    y: mech.y,
                    count: 20,
                    layer: 'fx',
                    frame: 'particle:ring',
                    blend: 'add',
                    speed: [60, 170],
                    lifespan: [0.25, 0.5],
                    color: ['#8ff4de', '#ffffff'],
                });
                soundStep('pop');
                return;
            }
            if (raid.debug.infiniteMechs) {
                game.particles.burst({
                    x: mech.x,
                    y: mech.y,
                    count: 10,
                    layer: 'fx',
                    frame: 'particle:spark',
                    blend: 'add',
                    speed: [40, 100],
                    lifespan: [0.2, 0.4],
                    color: ['#fff3b0', '#8ff4de'],
                });
                return;
            }
            removeMech(mech);
        }

        function collectPickups(): void
        {
            for (const pickup of tagged<PickupData>('treasure')) {
                const mech = mechs.find(member => distance(member.x, member.y, pickup.x, pickup.y) < 34);
                if (!mech) continue;
                roomLoot += pickup.data.value;
                pickup.destroy();
                game.particles.burst({
                    x: pickup.x,
                    y: pickup.y,
                    count: 18,
                    layer: 'fx',
                    frame: 'particle:star',
                    blend: 'add',
                    speed: [50, 160],
                    lifespan: [0.25, 0.55],
                    color: ['#fff3a1', '#ffd15f', '#8ff4de'],
                });
                soundStep('pickup');
            }
            for (const pickup of tagged<PickupData>('spare')) {
                const mech = mechs.find(member => distance(member.x, member.y, pickup.x, pickup.y) < 34);
                if (!mech || mechs.length >= 4) continue;
                addSpareMech(pickup.x, pickup.y + 20);
                pickup.destroy();
                game.particles.burst({
                    x: pickup.x,
                    y: pickup.y,
                    count: 16,
                    layer: 'fx',
                    frame: 'particle:soft',
                    blend: 'add',
                    speed: [40, 110],
                    lifespan: [0.35, 0.7],
                    color: ['#8ff4de', '#fff3a1'],
                });
                soundStep('pickup');
            }
            for (const kind of ['rapid-fire', 'multi-shot'] as const) {
                for (const pickup of tagged<PickupData>(kind)) {
                    const mech = mechs.find(member => distance(member.x, member.y, pickup.x, pickup.y) < 34);
                    if (!mech) continue;
                    if (kind === 'rapid-fire') bonusFireLevel = Math.min(MAX_TEMP_BONUS_LEVEL, bonusFireLevel + 1);
                    else bonusShotLevel = Math.min(MAX_TEMP_BONUS_LEVEL, bonusShotLevel + 1);
                    pickup.destroy();
                    game.particles.burst({
                        x: pickup.x,
                        y: pickup.y,
                        count: 18,
                        layer: 'fx',
                        frame: 'particle:star',
                        blend: 'add',
                        speed: [50, 150],
                        lifespan: [0.3, 0.65],
                        color: kind === 'rapid-fire' ? ['#fff3a1', '#ff9b43'] : ['#b2f3ff', '#73fff2'],
                    });
                    soundStep('pickup');
                }
            }
            // Shield pickup — temporary damage immunity
            for (const pickup of tagged<PickupData>('shield')) {
                const mech = mechs.find(member => distance(member.x, member.y, pickup.x, pickup.y) < 34);
                if (!mech) continue;
                shieldActive = true;
                shieldTimer = SHIELD_DURATION;
                pickup.destroy();
                game.particles.burst({
                    x: pickup.x, y: pickup.y, count: 20, layer: 'fx',
                    frame: 'particle:ring', blend: 'add',
                    speed: [60, 170], lifespan: [0.25, 0.5],
                    color: ['#44aaff', '#ffffff'],
                });
                soundStep('pickup');
            }
            // Slow-mo pickup — slows all enemies
            for (const pickup of tagged<PickupData>('slow')) {
                const mech = mechs.find(member => distance(member.x, member.y, pickup.x, pickup.y) < 34);
                if (!mech) continue;
                slowActive = true;
                slowTimer = SLOW_DURATION;
                pickup.destroy();
                game.particles.burst({
                    x: pickup.x, y: pickup.y, count: 20, layer: 'fx',
                    frame: 'particle:soft', blend: 'add',
                    speed: [40, 120], lifespan: [0.3, 0.6],
                    color: ['#aa66ff', '#ffffff'],
                });
                soundStep('pickup');
            }
            // Marker pickup — reveals stealth enemies
            for (const pickup of tagged<PickupData>('marker')) {
                const mech = mechs.find(member => distance(member.x, member.y, pickup.x, pickup.y) < 34);
                if (!mech) continue;
                // Reveal all stealth enemies
                for (const enemy of visibleEnemies()) {
                    if (enemy.data.kind === 'stealth') {
                        enemy.data.stealthVisible = true;
                        enemy.data.stealthAlpha = 1;
                        enemy.visible = true;
                    }
                }
                pickup.destroy();
                game.particles.burst({
                    x: pickup.x, y: pickup.y, count: 20, layer: 'fx',
                    frame: 'particle:star', blend: 'add',
                    speed: [50, 150], lifespan: [0.3, 0.6],
                    color: ['#ff8844', '#ffffff'],
                });
                soundStep('pickup');
            }
            // Fire line pickup — periodic fire damage
            for (const pickup of tagged<PickupData>('fireline')) {
                const mech = mechs.find(member => distance(member.x, member.y, pickup.x, pickup.y) < 34);
                if (!mech) continue;
                firelineActive = true;
                firelineTimer = FIRELINE_DURATION;
                firelineCooldown = 0;
                pickup.destroy();
                game.particles.burst({
                    x: pickup.x, y: pickup.y, count: 20, layer: 'fx',
                    frame: 'particle:spark', blend: 'add',
                    speed: [50, 160], lifespan: [0.3, 0.6],
                    color: ['#ff6622', '#ffaa44'],
                });
                soundStep('pickup');
            }
        }

        function spawnClearBonus(): void
        {
            if (bonusSpawned || !door?.alive) return;
            bonusSpawned = true;
            spawnPickup('treasure', door.x, door.y + 72, 50);
            soundStep('clear');
        }

        function completeRoom(cleared: boolean): void
        {
            if (ending) return;
            if (roomNumber === 8) {
                completeVictory(cleared);
                return;
            }
            ending = true;
            const localizedRoomName = roomName(roomNumber);
            const result = awardRoom(roomLoot, mechs.length, cleared, localizedRoomName, enemyPoints);
            result.name = localizedRoomName;
            const leader = mechs[0];
            if (!leader) {
                game.scenes.go('gameover');
                return;
            }
            game.rig.follow(null);
            game.camera.x = game.screen.width / 2;
            game.camera.y = game.screen.height / 2;
            game.rig.offset = { x: 0, y: 0 };
            game.scenes.go('between');
        }

        function completeVictory(cleared = visibleEnemies().length === 0): void
        {
            if (ending) return;
            ending = true;
            awardVictory(roomLoot, mechs.length, enemyPoints, cleared);
            game.rig.follow(null);
            game.camera.x = game.screen.width / 2;
            game.camera.y = game.screen.height / 2;
            game.rig.offset = { x: 0, y: 0 };
            game.scenes.go('victory');
        }

        function moveMechs(dt: number): void
        {
            const leader = mechs[0];
            if (!leader) return;
            let dx = 0, dy = 0;
            const axis = game.controls.axis('move');
            if (Math.abs(axis.x) + Math.abs(axis.y) > 0.08) {
                dx = axis.x;
                dy = axis.y;
            } else {
                const pointer = game.input.pointer;
                if (pointer?.down) {
                    const target = game.camera.toWorld(pointer.x, pointer.y);
                    dx = target.x - leader.x;
                    dy = target.y - leader.y;
                    const length = Math.hypot(dx, dy);
                    if (length > 2) {
                        dx /= length;
                        dy /= length;
                    } else {
                        dx = 0;
                        dy = 0;
                    }

                }
            }
            const magnitude = Math.hypot(dx, dy);
            if (magnitude > 1) {
                dx /= magnitude;
                dy /= magnitude;
            }
            const oldX = leader.x, oldY = leader.y;
            const speed = raid.debug.slowMotion ? 110 : 330;
            leader.x += dx * speed * dt;
            leader.y += dy * speed * dt;
            leader.x = Math.max(ROOM_BOUNDS.left + 18, Math.min(ROOM_BOUNDS.right - 18, leader.x));
            leader.y = Math.max(
                levelTop + 20,
                Math.min(ROOM_BOUNDS.bottom - 20, leader.y),
            );
            const movedX = leader.x - oldX;
            const movedY = leader.y - oldY;
            if (Math.hypot(movedX, movedY) > 0.1) leaderFacing = Math.atan2(movedY, movedX);
            leader.rot = leaderFacing;

            const movingFast = Math.hypot(movedX, movedY) / Math.max(dt, 0.001) > 155;
            const wantedSpread = movingFast ? 100 : 44;
            formationSpread += (wantedSpread - formationSpread) * Math.min(1, dt * 5);
            const forward = { x: Math.cos(leaderFacing), y: Math.sin(leaderFacing) };
            const side = { x: -forward.y, y: forward.x };
            const positions = [
                { x: leader.x - forward.x * formationSpread + side.x * formationSpread * 0.7, y: leader.y - forward.y * formationSpread + side.y * formationSpread * 0.7 },
                { x: leader.x - forward.x * formationSpread - side.x * formationSpread * 0.7, y: leader.y - forward.y * formationSpread - side.y * formationSpread * 0.7 },
                { x: leader.x - forward.x * formationSpread * 1.85, y: leader.y - forward.y * formationSpread * 1.85 },
            ];
            for (let index = 1; index < mechs.length; index++) {
                const follower = followers.find(item => item.mech === mechs[index]);
                const position = positions[index - 1];
                if (!follower || !position) continue;
                follower.target.x = position.x;
                follower.target.y = position.y;
                follower.agent.maxSpeed = raid.debug.slowMotion ? 120 : 360;
            }
            if (marker?.alive) {
                marker.x = leader.x;
                marker.y = leader.y + 4;
            }
        }

        function animateMechs(): void
        {
            for (const mech of mechs) {
                const breath = Math.sin(pulseTime * 4 + mech.data.phase);
                mech.sx = MECH_VISUAL_SCALE * (1 + breath * 0.035);
                mech.sy = MECH_VISUAL_SCALE * (1 - breath * 0.035);
            }
        }

        function updateGuards(dt: number): void
        {
            const leader = mechs[0];
            for (const guard of visibleEnemies()) {
                if (!guard.alive) continue;
                // Activate if player is close enough by distance OR in the same section by Y
                const distToPlayer = distance(guard.x, guard.y, leader.x, leader.y);
                const sectionOfGuard = Math.floor((SURVIVOR_START.y - guard.y) / sectionSpacing);
                const sectionOfPlayer = Math.floor((SURVIVOR_START.y - leader.y) / sectionSpacing);
                const sameSection = Math.abs(sectionOfGuard - sectionOfPlayer) <= 1;
                if (distToPlayer > activationDistance && !sameSection) continue;
                guard.data.flash = Math.max(0, guard.data.flash - dt);
                guard.data.touchCooldown = Math.max(0, guard.data.touchCooldown - dt);

                // Update leader velocity for predictive aiming
                leaderVelX = leader.x - leaderPrevX;
                leaderVelY = leader.y - leaderPrevY;
                leaderPrevX = leader.x;
                leaderPrevY = leader.y;

                if (guard.data.kind === 'boss') {
                    updateBoss(guard, dt);
                    continue;
                }

                if (guard.data.kind === 'roller' || guard.data.kind === 'mini-roller') {
                    const speed = (guard.data.kind === 'mini-roller' ? 135 : 175) * speedMultiplier;
                    if (guard.data.axis === 'x') {
                        guard.x += guard.data.direction * speed * dt;
                        if (Math.abs(guard.x - guard.data.origin) > guard.data.span) guard.data.direction *= -1;
                        guard.x = Math.max(guard.data.origin - guard.data.span, Math.min(guard.data.origin + guard.data.span, guard.x));
                    } else {
                        guard.y += guard.data.direction * speed * dt;
                        if (Math.abs(guard.y - guard.data.origin) > guard.data.span) guard.data.direction *= -1;
                        guard.y = Math.max(guard.data.origin - guard.data.span, Math.min(guard.data.origin + guard.data.span, guard.y));
                    }
                    if (guard.data.touchCooldown <= 0) {
                        const touched = mechs.find(mech => distance(mech.x, mech.y, guard.x, guard.y) < 37);
                        if (touched) {
                            guard.data.touchCooldown = 0.8;
                            hitSquad(touched);
                        }
                    }
                    guard.rot += dt * guard.data.direction * 1.8;
                } else if (guard.data.kind === 'striker') {
                    // Striker: moves toward a target mech while firing
                    const targetMech = mechs[guard.data.chargeTarget % mechs.length] || mechs[0];
                    const distToTarget = distance(guard.x, guard.y, targetMech.x, targetMech.y);
                    const strikerSpeed = STRIKER_SPEED * speedMultiplier;

                    // Move toward target if out of range
                    if (distToTarget > STRIKER_RANGE) {
                        const dx = targetMech.x - guard.x;
                        const dy = targetMech.y - guard.y;
                        const len = Math.hypot(dx, dy);
                        if (len > 1) {
                            guard.x += (dx / len) * strikerSpeed * dt;
                            guard.y += (dy / len) * strikerSpeed * dt;
                        }
                        guard.rot = Math.atan2(dy, dx);
                    } else if (distToTarget > STRIKER_RANGE * 0.6) {
                        // Back away if too close
                        const dx = targetMech.x - guard.x;
                        const dy = targetMech.y - guard.y;
                        const len = Math.hypot(dx, dy);
                        if (len > 1) {
                            guard.x -= (dx / len) * strikerSpeed * 0.5 * dt;
                            guard.y -= (dy / len) * strikerSpeed * 0.5 * dt;
                        }
                    }

                    // Fire at target
                    guard.data.timer -= dt;
                    if (guard.data.timer < 0.4) guard.tint = '#00e5ff';
                    else guard.tint = guard.data.flash > 0 ? '#ffffff' : '#ffffff';
                    if (guard.data.timer <= 0 && targetMech) {
                        const pred = predictPosition(guard.x, guard.y, PREDICTIVE_LEAD_TIME);
                        fireBolt(guard.x, guard.y + 8, pred.x, pred.y, false);
                        guard.data.timer = STRIKER_FIRE_INTERVAL;
                        // Occasionally switch target mech
                        if (game.rng.between(0, 99) < 30) {
                            guard.data.chargeTarget = game.rng.between(0, Math.max(1, mechs.length - 1));
                        }
                    }
                } else if (guard.data.kind === 'weaver') {
                    // Weaver: sine-wave movement, predictive aim
                    const weaverSpeed = WEAVER_SPEED * speedMultiplier;
                    guard.data.weavePhase += dt * weaverSpeed * 0.05;
                    const weaveOffset = Math.sin(guard.data.weavePhase) * WEAVER_AMPLITUDE;
                    const originalX = guard.data.origin;
                    guard.x = originalX + weaveOffset;

                    // Keep in bounds
                    guard.x = Math.max(ROOM_BOUNDS.left + 25, Math.min(ROOM_BOUNDS.right - 25, guard.x));

                    // Slowly drift toward player
                    const dx = leader.x - guard.x;
                    guard.x += Math.sign(dx) * Math.min(Math.abs(dx), 15 * dt);

                    // Fire with predictive aim
                    guard.data.timer -= dt;
                    if (guard.data.timer < 0.5) guard.tint = '#d4a5e5';
                    else guard.tint = guard.data.flash > 0 ? '#ffffff' : '#ffffff';
                    if (guard.data.timer <= 0) {
                        const pred = predictPosition(guard.x, guard.y, PREDICTIVE_LEAD_TIME * 1.2);
                        // Weaver fires a 2-bolt spread
                        fireVolley(guard.x, guard.y + 8, pred.x, pred.y, 2, 0.25, false);
                        guard.data.timer = WEAVER_FIRE_INTERVAL;
                    }
                } else if (guard.data.kind === 'tank') {
                    // Tank: slow movement, periodic shield, heavy fire
                    guard.data.timer -= dt;
                    guard.data.shieldTimer -= dt;
                    // Shield regenerates
                    if (guard.data.shieldTimer <= 0) guard.data.shieldTimer = 4 + game.rng.between(0, 100) / 100;
                    // Telegraph shield
                    if (guard.data.shieldTimer < 1.0) guard.tint = '#44aaff';
                    else guard.tint = guard.data.flash > 0 ? '#ffffff' : '#ffffff';
                    // Fire at leader
                    if (guard.data.timer <= 0 && leader) {
                        const pred = predictPosition(guard.x, guard.y + 8, PREDICTIVE_LEAD_TIME * 0.9);
                        fireVolley(guard.x, guard.y + 8, pred.x, pred.y, 3, 0.3, false);
                        guard.data.timer = 3.0 / fireRateMultiplier;
                    }
                } else if (guard.data.kind === 'sniper') {
                    // Sniper: long range, high damage, slow fire rate
                    guard.data.timer -= dt;
                    // Telegraph before firing
                    if (guard.data.timer < 1.0) guard.tint = '#ff3333';
                    else guard.tint = guard.data.flash > 0 ? '#ffffff' : '#ffffff';
                    if (guard.data.timer <= 0 && leader) {
                        const pred = predictPosition(guard.x, guard.y + 8, PREDICTIVE_LEAD_TIME * 1.5);
                        fireBolt(guard.x, guard.y + 8, pred.x, pred.y, false, 2);
                        guard.data.timer = 2.5 / fireRateMultiplier;
                    }
                } else if (guard.data.kind === 'stealth') {
                    // Stealth: invisible until close, then attacks
                    const distToLeader = leader ? distance(guard.x, guard.y, leader.x, leader.y) : 9999;
                    // Become visible when close
                    if (distToLeader < 250) {
                        guard.data.stealthVisible = true;
                        guard.data.stealthAlpha = Math.min(1, guard.data.stealthAlpha + dt * 2);
                    } else {
                        guard.data.stealthVisible = false;
                        guard.data.stealthAlpha = Math.max(0.3, guard.data.stealthAlpha - dt * 0.5);
                    }
                    guard.alpha = guard.data.stealthAlpha;
                    // Patrol toward leader
                    if (distToLeader > 200 && leader) {
                        const dx = leader.x - guard.x;
                        const dy = leader.y - guard.y;
                        const len = Math.hypot(dx, dy);
                        if (len > 1) {
                            guard.x += (dx / len) * 50 * speedMultiplier * dt;
                            guard.y += (dy / len) * 50 * speedMultiplier * dt;
                        }
                    }
                    // Fire when visible
                    guard.data.timer -= dt;
                    if (guard.data.timer < 0.4) guard.tint = '#cc88ff';
                    else guard.tint = guard.data.flash > 0 ? '#ffffff' : '#ffffff';
                    if (guard.data.timer <= 0 && leader && guard.data.stealthVisible) {
                        const pred = predictPosition(guard.x, guard.y + 8, PREDICTIVE_LEAD_TIME * 0.7);
                        fireBolt(guard.x, guard.y + 8, pred.x, pred.y, false);
                        guard.data.timer = 2.0 / fireRateMultiplier;
                    }
                } else if (guard.data.kind === 'mini-boss') {
                    // Mini-boss: moves around, fires volleys, spawns mini-rollers
                    guard.data.miniBossTimer -= dt;
                    guard.data.flash = Math.max(0, guard.data.flash - dt);
                    // Move toward leader slowly
                    if (leader) {
                        const dx = leader.x - guard.x;
                        const dy = leader.y - guard.y;
                        const len = Math.hypot(dx, dy);
                        if (len > 150) {
                            guard.x += (dx / len) * 60 * speedMultiplier * dt;
                            guard.y += (dy / len) * 60 * speedMultiplier * dt;
                        }
                    }
                    // Fire volleys periodically
                    guard.data.timer -= dt;
                    if (guard.data.timer < 0.5) guard.tint = '#ff6644';
                    else guard.tint = guard.data.flash > 0 ? '#ffffff' : '#ffffff';
                    if (guard.data.timer <= 0 && leader) {
                        const pred = predictPosition(guard.x, guard.y + 8, PREDICTIVE_LEAD_TIME);
                        fireVolley(guard.x, guard.y + 8, pred.x, pred.y, 5, 0.5, false);
                        guard.data.timer = 2.0 / fireRateMultiplier;
                        // Spawn mini-rollers periodically
                        guard.data.miniBossTimer -= dt;
                        if (guard.data.miniBossTimer <= 0) {
                            spawnGuard({
                                kind: 'mini-roller',
                                x: guard.x - 80,
                                y: guard.y + 100,
                                axis: 'x',
                                span: 100,
                            });
                            spawnGuard({
                                kind: 'mini-roller',
                                x: guard.x + 80,
                                y: guard.y + 100,
                                axis: 'x',
                                span: 100,
                            });
                            guard.data.miniBossTimer = 5.0;
                        }
                    }
                } else {
                    // Blinker / Spitter — with patrol movement
                    guard.data.timer -= dt;

                    // Patrol movement (small back-and-forth)
                    const patrolSpeed = guard.data.patrolSpeed * speedMultiplier;
                    if (guard.data.patrolAxis === 'x') {
                        guard.x += guard.data.direction * patrolSpeed * dt;
                        if (Math.abs(guard.x - guard.data.origin) > guard.data.patrolSpan) {
                            guard.data.direction *= -1;
                        }
                    } else {
                        guard.y += guard.data.direction * patrolSpeed * dt;
                        if (Math.abs(guard.y - guard.data.origin) > guard.data.patrolSpan) {
                            guard.data.direction *= -1;
                        }
                    }

                    // Telegraph before firing
                    if (guard.data.timer < 0.55) guard.tint = guard.data.kind === 'spitter' ? '#eaff8a' : '#ffe77b';
                    else guard.tint = guard.data.flash > 0 ? '#ffffff' : '#ffffff';

                    if (guard.data.timer <= 0 && leader) {
                        if (guard.data.kind === 'spitter') {
                            const center = squadCenter();
                            if (center) fireVolley(guard.x, guard.y + 8, center.x, center.y, SPITTER_VOLLEY_COUNT, SPITTER_VOLLEY_SPREAD);
                            guard.data.timer = 2.8;
                        } else {
                            // Blinker uses predictive aiming too
                            const pred = predictPosition(guard.x, guard.y + 8, PREDICTIVE_LEAD_TIME * 0.8);
                            fireBolt(guard.x, guard.y + 8, pred.x, pred.y, false);
                            guard.data.timer = roomNumber === 1 ? 4.4 : 2.4;
                        }
                    }
                }
                if (guard.data.flash > 0) guard.tint = '#ffffff';
            }
        }

        function updateShots(dt: number): void
        {
            const viewTopLeft = game.camera.toWorld(-80, -80);
            const viewBottomRight = game.camera.toWorld(game.screen.width + 80, game.screen.height + 80);
            for (const shot of tagged<ShotData>('player-shot')) {
                const dx = shot.data.vx * dt, dy = shot.data.vy * dt;
                const distanceToMove = Math.hypot(dx, dy);
                const wall = distanceToMove > 0
                    ? game.collide.raycast(shot.x, shot.y, dx / distanceToMove, dy / distanceToMove, distanceToMove + 4, 'wall')
                    : null;
                if (wall && wall.dist <= distanceToMove + 4) {
                    shot.destroy();
                    game.particles.burst({
                        x: wall.x,
                        y: wall.y,
                        count: 4,
                        layer: 'fx',
                        frame: 'particle:spark',
                        blend: 'add',
                        speed: [25, 75],
                        lifespan: [0.15, 0.28],
                        color: ['#73fff2', '#ffffff'],
                    });
                    continue;
                }
                shot.x += dx;
                shot.y += dy;
                const target = visibleEnemies().find(enemy =>
                    (enemy.data.kind !== 'boss' || enemy.data.exposed)
                    && distance(shot.x, shot.y, enemy.x, enemy.y) < (enemy.data.kind === 'boss' ? 48 : 25));
                if (target) {
                    shot.destroy();
                    hitGuard(target, shot.data.damage);
                } else if (
                    shot.x < viewTopLeft.x || shot.x > viewBottomRight.x
                    || shot.y < viewTopLeft.y || shot.y > viewBottomRight.y
                ) {
                    shot.destroy();
                }
            }
            for (const shot of tagged<ShotData>('alien-shot')) {
                const dx = shot.data.vx * dt, dy = shot.data.vy * dt;
                const distanceToMove = Math.hypot(dx, dy);
                const wall = distanceToMove > 0
                    ? game.collide.raycast(shot.x, shot.y, dx / distanceToMove, dy / distanceToMove, distanceToMove + 4, 'wall')
                    : null;
                if (wall && wall.dist <= distanceToMove + 4) {
                    shot.destroy();
                    game.particles.burst({
                        x: wall.x,
                        y: wall.y,
                        count: 4,
                        layer: 'fx',
                        frame: 'particle:spark',
                        blend: 'add',
                        speed: [25, 75],
                        lifespan: [0.15, 0.28],
                        color: ['#ff98ba', '#ffffff'],
                    });
                    continue;
                }
                shot.x += dx;
                shot.y += dy;
                const target = mechs.find(mech => distance(shot.x, shot.y, mech.x, mech.y) < 24);
                if (target) {
                    shot.destroy();
                    hitSquad(target);
                } else if (
                    shot.x < viewTopLeft.x || shot.x > viewBottomRight.x
                    || shot.y < viewTopLeft.y || shot.y > viewBottomRight.y
                ) {
                    shot.destroy();
                }
            }
        }

        function updateHud(): void
        {
            roomLabel.text = `${t('room').toUpperCase()} ${roomNumber}  ${roomName(roomNumber)}`;
            mechLabel.text = `${t('mechs').toUpperCase()} ${mechs.length}`;
            treasureLabel.text = `${t('treasure').toUpperCase()} +${roomLoot}`;
            scoreLabel.text = `${t('score').toUpperCase()} ${raid.score + roomLoot + enemyPoints}`;
            bubbleLabel.text = bubbleActive ? t('bubbleReady') : '';
            const leader = mechs[0];
            const currentSection = leader
                ? Math.max(0, Math.min(scrollsPerLevel, Math.floor((SURVIVOR_START.y - leader.y) / sectionSpacing)))
                : 0;
            waveLabel.text = `${t('wave')} ${currentSection + 1}/${scrollsPerLevel + 1}  ${t('fireRate')}: ${bonusFireLevel}  ${t('shots')}: ${1 + bonusShotLevel}`;
            // Combo display
            if (waveLabel2) {
                if (comboMultiplier > 1) {
                    waveLabel2.text = `COMBO x${comboMultiplier}`;
                } else {
                    waveLabel2.text = '';
                }
                // Active pickups display
                const activePickups: string[] = [];
                if (shieldActive) activePickups.push(`SHIELD ${Math.ceil(shieldTimer)}`);
                if (slowActive) activePickups.push(`SLOW ${Math.ceil(slowTimer)}`);
                if (firelineActive) activePickups.push(`FIRE ${Math.ceil(firelineTimer)}`);
                if (activePickups.length > 0) {
                    waveLabel2.text += `  |  ${activePickups.join('  |  ')}`;
                }
            }
            doorHint.text = leader && door && distance(leader.x, leader.y, door.x, door.y) < 180
                ? 'ПОДНИМИТЕСЬ К ВЫХОДУ ВВЕРХУ'
                : '';
            exitSign.visible = (leader && door && distance(leader.x, leader.y, door.x, door.y) < 300) || false;
        }

        function give(item: string): string
        {
            if (item === 'faster-firing') {
                raid.fasterFiring = Math.min(4, raid.fasterFiring + 1);
                saveRaid();
                return `faster-firing ${raid.fasterFiring}`;
            }
            if (item === 'bubble') {
                bubbleActive = true;
                raid.bubble = true;
                saveRaid();
                return 'bubble ready';
            }
            if (item === 'spare-mech') {
                addSpareMech(mechs[0]?.x ?? 360, mechs[0]?.y ?? 1080);
                return `squad ${mechs.length}`;
            }
            return `unknown item ${item}`;
        }

        function giveTreasure(amount: number): string
        {
            roomLoot += amount;
            updateHud();
            return `room treasure +${amount}`;
        }

        function winRoom(): string
        {
            const leader = mechs[0];
            const enemies = leader
                ? visibleEnemies().filter(enemy => distance(enemy.x, enemy.y, leader.x, leader.y) < activationDistance / 2)
                : [];
            for (const enemy of enemies) {
                if (enemy.data.kind === 'boss') {
                    enemy.data.exposed = true;
                    hitGuard(enemy, enemy.data.hp);
                } else {
                    removeGuard(enemy);
                }
            }
            return roomNumber === 8 && ending ? 'vault defeated' : 'nearby guards cleared';
        }

        function loseMech(): string
        {
            const mech = mechs[0];
            if (mech) hitSquad(mech);
            return `mechs ${mechs.length}`;
        }

        function loseRoom(): string
        {
            for (const mech of [...mechs]) {
                hitSquad(mech);
                if (ending) break;
            }
            return 'squad lost';
        }

        bindLiveActions({ give, giveTreasure, winRoom, loseMech, loseRoom });
        clearPlay = () => {
            bindLiveActions(null);
            for (const follower of followers) follower.agent.kill();
            game.steering.agents2d.clear();
            game.collide.continuous = false;
            stopTheme();
            // Clean up moving walls
            for (const wall of movingWalls) {
                if (wall.alive) wall.destroy();
            }
            movingWalls = [];
        };

        game.step('pocket-squad-play', dt => {
            if (ending) return;
            const effectiveDt = raid.debug.slowMotion ? dt * 0.35 : (slowActive ? dt * 0.5 : dt);
            pulseTime += effectiveDt;
            moveMechs(effectiveDt);
            const leader = mechs[0];
            if (leader && Math.abs(leader.y - floorCenterY) > 600) refreshFloor(leader.y);
            animateMechs();

            // Update combo timer
            if (comboTimer > 0) {
                comboTimer -= effectiveDt;
                if (comboTimer <= 0) {
                    comboCount = 0;
                    comboMultiplier = 1;
                }
            }

            // Update shield timer
            if (shieldActive) {
                shieldTimer -= effectiveDt;
                if (shieldTimer <= 0) shieldActive = false;
            }

            // Update slow-mo timer
            if (slowActive) {
                slowTimer -= effectiveDt;
                if (slowTimer <= 0) slowActive = false;
            }

            // Update fire line
            if (firelineActive) {
                firelineTimer -= effectiveDt;
                firelineCooldown -= effectiveDt;
                if (firelineCooldown <= 0) {
                    firelineCooldown = FIRELINE_INTERVAL;
                    // Damage all enemies in a horizontal line
                    for (const enemy of visibleEnemies()) {
                        if (Math.abs(enemy.y - leader.y) < 60) {
                            hitGuard(enemy, FIRELINE_DAMAGE);
                        }
                    }
                    // Visual effect
                    game.particles.burst({
                        x: leader.x, y: leader.y, count: 10, layer: 'fx',
                        frame: 'particle:spark', blend: 'add',
                        speed: [100, 200], lifespan: [0.2, 0.4],
                        color: ['#ff6622', '#ffaa44'],
                    });
                }
                if (firelineTimer <= 0) firelineActive = false;
            }

            // Update moving walls
            for (const wall of movingWalls) {
                if (!wall.alive) continue;
                const wd = wall.data as Record<string, number>;
                wd.phase = (wd.phase || 0) + effectiveDt * 0.8;
                wall.x = (wd.originX || 0) + Math.sin(wd.phase) * WALL_MOVE_AMPLITUDE;
            }

            updateGuards(effectiveDt);
            for (const mech of mechs) tryFire(mech, effectiveDt);
            updateShots(effectiveDt);
            collectPickups();
            if (!ending && door && distance(mechs[0]?.x ?? 0, mechs[0]?.y ?? 0, door.x, door.y) < 58) {
                completeRoom(visibleEnemies().length === 0);
            }
            if (!ending) {
                updateHud();
            }
        });
    },
    exit(): void {
        clearPlay();
        clearPlay = () => {};
    },
};

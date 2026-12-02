import { game } from './engine.js';
import { setLanguage, type Language } from './i18n.js';
import { roomName } from './i18n.js';

export type RaidState = {
    room: number;
    highestRoom: number;
    roomsCleared: number;
    score: number;
    treasure: number;
    currency: number;
    fasterFiring: number;
    bubble: boolean;
    mechCount: number;
    activeMechs: number;
    slot: number;
    muted: boolean;
    language: Language;
    debug: {
        infiniteMechs: boolean;
        invincible: boolean;
        oneHitGuards: boolean;
        slowMotion: boolean;
    };
};

export type SaveData = {
    room: number;
    highestRoom: number;
    roomsCleared: number;
    score: number;
    treasure: number;
    currency: number;
    fasterFiring: number;
    bubble: boolean;
    mechCount: number;
};

export type SettingsData = {
    muted: boolean;
    language: Language;
};

export type RoomResult = {
    room: number;
    name: string;
    survivors: number;
    loot: number;
    enemyPoints: number;
    survivorBonus: number;
    clearBonus: number;
    cleared: boolean;
};

export type LiveActions = {
    give(item: string): string;
    giveTreasure(amount: number): string;
    winRoom(): string;
    loseMech(): string;
    loseRoom(): string;
};

const SAVE_KEY = 'slots';
const SETTINGS_KEY = 'settings';
const SLOT_COUNT = 3;
export const FIRE_UPGRADE_BASE_COST = 30;
export const BUBBLE_COST = 35;
export const MAX_FIRE_UPGRADES = 4;
const DEFAULT_SAVE: SaveData = {
    room: 1,
    highestRoom: 1,
    roomsCleared: 0,
    score: 0,
    treasure: 0,
    currency: 0,
    fasterFiring: 0,
    bubble: false,
    mechCount: 4,
};

export const raid: RaidState = {
    ...DEFAULT_SAVE,
    activeMechs: 4,
    slot: 0,
    muted: false,
    language: 'auto',
    debug: {
        infiniteMechs: false,
        invincible: false,
        oneHitGuards: false,
        slowMotion: false,
    },
};

export let lastResult: RoomResult | null = null;
export let liveActions: LiveActions | null = null;

function isSaveData(value: unknown): value is SaveData
{
    if (typeof value !== 'object' || value === null) return false;
    const data = value as Record<string, unknown>;
    return typeof data.room === 'number' && Number.isInteger(data.room) && data.room >= 1 && data.room <= 8
        && typeof data.highestRoom === 'number' && Number.isInteger(data.highestRoom) && data.highestRoom >= 1 && data.highestRoom <= 8
        && typeof data.roomsCleared === 'number' && Number.isInteger(data.roomsCleared) && data.roomsCleared >= 0
        && typeof data.score === 'number' && Number.isFinite(data.score) && data.score >= 0
        && typeof data.treasure === 'number' && Number.isFinite(data.treasure) && data.treasure >= 0
        && typeof data.currency === 'number' && Number.isFinite(data.currency) && data.currency >= 0
        && typeof data.fasterFiring === 'number' && Number.isInteger(data.fasterFiring) && data.fasterFiring >= 0
        && typeof data.bubble === 'boolean'
        && typeof data.mechCount === 'number' && Number.isInteger(data.mechCount) && data.mechCount >= 1 && data.mechCount <= 4;
}

function saveSlots(): Array<SaveData | null>
{
    const stored = game.save.read<unknown>(SAVE_KEY, null);
    if (!Array.isArray(stored)) return Array.from({ length: SLOT_COUNT }, () => null);
    return Array.from({ length: SLOT_COUNT }, (_, index) => isSaveData(stored[index]) ? stored[index] : null);
}

export function getSlots(): Array<SaveData | null>
{
    return saveSlots();
}

export function saveRaid(): void
{
    const slots = saveSlots();
    slots[raid.slot] = {
        room: raid.room,
        highestRoom: raid.highestRoom,
        roomsCleared: raid.roomsCleared,
        score: raid.score,
        treasure: raid.treasure,
        currency: raid.currency,
        fasterFiring: raid.fasterFiring,
        bubble: raid.bubble,
        mechCount: raid.mechCount,
    };
    game.save.write(SAVE_KEY, slots);
}

export function loadRaid(slot: number): boolean
{
    const data = saveSlots()[slot];
    if (!data) return false;
    Object.assign(raid, data, { slot });
    raid.activeMechs = raid.mechCount;
    raid.debug.infiniteMechs = false;
    raid.debug.invincible = false;
    raid.debug.oneHitGuards = false;
    raid.debug.slowMotion = false;
    lastResult = null;
    return true;
}

export function startNewRaid(slot: number): void
{
    const previous = saveSlots()[slot];
    Object.assign(raid, DEFAULT_SAVE, {
        slot,
        highestRoom: previous?.highestRoom ?? 1,
        mechCount: 4,
        activeMechs: 4,
    });
    raid.debug.infiniteMechs = false;
    raid.debug.invincible = false;
    raid.debug.oneHitGuards = false;
    raid.debug.slowMotion = false;
    lastResult = null;
    saveRaid();
}

export function startAtSector(slot: number, room: number): boolean
{
    if (!loadRaid(slot) || room > raid.highestRoom) return false;
    raid.room = room;
    raid.mechCount = 4;
    raid.activeMechs = 4;
    raid.bubble = false;
    lastResult = null;
    saveRaid();
    return true;
}

export function awardRoom(
    loot: number,
    survivors: number,
    cleared: boolean,
    name: string,
    enemyPoints = 0,
): RoomResult
{
    const survivorBonus = survivors * 50;
    const clearBonus = cleared ? 150 : 0;
    const result: RoomResult = {
        room: raid.room,
        name,
        survivors,
        loot,
        enemyPoints,
        survivorBonus,
        clearBonus,
        cleared,
    };
    raid.score += loot + enemyPoints + survivorBonus + clearBonus;
    raid.treasure += loot;
    raid.currency += loot;
    raid.roomsCleared += cleared ? 1 : 0;
    raid.mechCount = survivors;
    raid.activeMechs = survivors;
    raid.bubble = false;
    raid.room = Math.min(8, raid.room + 1);
    raid.highestRoom = Math.max(raid.highestRoom, raid.room);
    lastResult = result;
    saveRaid();
    return result;
}

export function buyFasterFiring(): boolean
{
    const cost = FIRE_UPGRADE_BASE_COST + raid.fasterFiring * 20;
    if (raid.currency < cost || raid.fasterFiring >= MAX_FIRE_UPGRADES) return false;
    raid.currency -= cost;
    raid.fasterFiring += 1;
    saveRaid();
    return true;
}

export function buyBubble(): boolean
{
    if (raid.currency < BUBBLE_COST || raid.bubble) return false;
    raid.currency -= BUBBLE_COST;
    raid.bubble = true;
    saveRaid();
    return true;
}

export function retryRoom(): void
{
    raid.mechCount = 4;
    raid.activeMechs = 4;
    saveRaid();
}

export function awardVictory(loot: number, survivors: number, enemyPoints = 0, cleared = true): void
{
    const survivorBonus = survivors * 50;
    const clearBonus = cleared ? 150 : 0;
    raid.score += loot + enemyPoints + survivorBonus + clearBonus;
    raid.treasure += loot;
    raid.currency += loot;
    raid.roomsCleared += cleared ? 1 : 0;
    raid.highestRoom = 8;
    raid.mechCount = survivors;
    raid.activeMechs = survivors;
    raid.bubble = false;
    raid.room = 8;
    lastResult = {
        room: 8,
        name: roomName(8),
        survivors,
        loot,
        enemyPoints,
        survivorBonus,
        clearBonus,
        cleared,
    };
    saveRaid();
}

export function saveSettings(): void
{
    game.save.write(SETTINGS_KEY, { muted: raid.muted, language: raid.language } satisfies SettingsData);
}

export function loadSettings(): void
{
    const settings = game.save.read<unknown>(SETTINGS_KEY, null);
    if (typeof settings === 'object' && settings !== null) {
        const data = settings as Partial<SettingsData>;
        raid.muted = typeof data.muted === 'boolean' ? data.muted : false;
        raid.language = data.language === 'ru' || data.language === 'en' ? data.language : 'auto';
    } else {
        raid.muted = false;
        raid.language = 'auto';
    }
    setLanguage(raid.language);
    if (raid.muted) game.commands.mute();
    else game.commands.unmute();
}

export function bindLiveActions(actions: LiveActions | null): void
{
    liveActions = actions;
}

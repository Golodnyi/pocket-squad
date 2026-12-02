import type { Point, Rect } from '../rooms.js';

export type LevelConfig = {
    scrolls: number;
    sectionSpacing: number;
    activationDistance: number;
    hpMultiplier: number;
    speedMultiplier: number;
    fireRateMultiplier: number;
    // Система волн — сколько волн в комнате, дистанция между ними
    waves: number;
    waveSpacing: number;
    // Дополнительные враги в каждой волне
    extraPerWave?: { kind: string; count: number }[];
    // Мини-босс — появляется после N волн
    miniBossWave?: number;
    miniBossKind?: string;
};

export const LEVELS: Record<number, LevelConfig> = {
    1: {
        scrolls: 8, sectionSpacing: 280, activationDistance: 800,
        hpMultiplier: 1.0, speedMultiplier: 1.0, fireRateMultiplier: 1.0,
        waves: 3, waveSpacing: 280,
    },
    2: {
        scrolls: 8, sectionSpacing: 280, activationDistance: 800,
        hpMultiplier: 1.0, speedMultiplier: 1.0, fireRateMultiplier: 1.0,
        waves: 3, waveSpacing: 280,
    },
    3: {
        scrolls: 9, sectionSpacing: 270, activationDistance: 850,
        hpMultiplier: 1.0, speedMultiplier: 1.0, fireRateMultiplier: 1.05,
        waves: 3, waveSpacing: 270,
    },
    4: {
        scrolls: 9, sectionSpacing: 270, activationDistance: 850,
        hpMultiplier: 1.1, speedMultiplier: 1.05, fireRateMultiplier: 1.05,
        waves: 4, waveSpacing: 270,
        extraPerWave: [{ kind: 'striker', count: 1 }],
    },
    5: {
        scrolls: 10, sectionSpacing: 260, activationDistance: 900,
        hpMultiplier: 1.1, speedMultiplier: 1.05, fireRateMultiplier: 1.1,
        waves: 4, waveSpacing: 260,
        extraPerWave: [
            { kind: 'striker', count: 1 },
            { kind: 'weaver', count: 1 },
        ],
        miniBossWave: 4, miniBossKind: 'mini-boss',
    },
    6: {
        scrolls: 10, sectionSpacing: 260, activationDistance: 900,
        hpMultiplier: 1.2, speedMultiplier: 1.1, fireRateMultiplier: 1.1,
        waves: 4, waveSpacing: 260,
        extraPerWave: [
            { kind: 'striker', count: 1 },
            { kind: 'weaver', count: 1 },
        ],
        miniBossWave: 4, miniBossKind: 'mini-boss',
    },
    7: {
        scrolls: 11, sectionSpacing: 250, activationDistance: 950,
        hpMultiplier: 1.25, speedMultiplier: 1.1, fireRateMultiplier: 1.15,
        waves: 5, waveSpacing: 250,
        extraPerWave: [
            { kind: 'striker', count: 2 },
            { kind: 'weaver', count: 1 },
            { kind: 'tank', count: 1 },
        ],
        miniBossWave: 5, miniBossKind: 'mini-boss',
    },
    8: {
        scrolls: 11, sectionSpacing: 250, activationDistance: 950,
        hpMultiplier: 1.3, speedMultiplier: 1.1, fireRateMultiplier: 1.2,
        waves: 5, waveSpacing: 250,
        extraPerWave: [
            { kind: 'striker', count: 2 },
            { kind: 'weaver', count: 2 },
            { kind: 'tank', count: 1 },
            { kind: 'sniper', count: 1 },
        ],
        miniBossWave: 5, miniBossKind: 'mini-boss',
    },
};

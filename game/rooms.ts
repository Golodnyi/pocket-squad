export type GuardKind = 'blinker' | 'roller' | 'spitter' | 'boss' | 'mini-roller' | 'striker' | 'weaver' | 'tank' | 'sniper' | 'stealth' | 'mini-boss';
export type Point = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type GuardPlacement = Point & { kind: GuardKind; axis?: 'x' | 'y'; span?: number; side?: 'left' | 'right' | 'bottom' };
export type RoomSpec = {
    name: string;
    sector: 'Внешние казармы' | 'Реакторные залы' | 'Глубокое хранилище';
    theme: 'outer' | 'reactor' | 'vault';
    guards: GuardPlacement[];
    chests: Point[];
    spares: Point[];
    pillars: Rect[];
};

export const ROOMS: RoomSpec[] = [
    {
        name: 'Входные ворота',
        sector: 'Внешние казармы',
        theme: 'outer',
        guards: [
            { kind: 'blinker', x: 220, y: 440 },
            { kind: 'blinker', x: 500, y: 440 },
        ],
        chests: [{ x: 110, y: 760 }, { x: 610, y: 760 }, { x: 360, y: 1020 }],
        spares: [],
        pillars: [],
    },
    {
        name: 'Перекрёстный огонь',
        sector: 'Внешние казармы',
        theme: 'outer',
        guards: [
            { kind: 'blinker', x: 180, y: 400 },
            { kind: 'blinker', x: 540, y: 400 },
            { kind: 'roller', x: 360, y: 650, axis: 'x', span: 170 },
        ],
        chests: [{ x: 150, y: 700 }, { x: 570, y: 820 }],
        spares: [],
        pillars: [{ x: 290, y: 850, w: 70, h: 70 }, { x: 430, y: 850, w: 70, h: 70 }],
    },
    {
        name: 'Коридор патруля',
        sector: 'Внешние казармы',
        theme: 'outer',
        guards: [
            { kind: 'blinker', x: 180, y: 400 },
            { kind: 'blinker', x: 540, y: 520 },
            { kind: 'roller', x: 360, y: 650, axis: 'x', span: 220 },
            { kind: 'roller', x: 360, y: 830, axis: 'x', span: 220 },
        ],
        chests: [{ x: 100, y: 570 }, { x: 620, y: 940 }],
        spares: [{ x: 360, y: 1020 }],
        pillars: [{ x: 290, y: 470, w: 60, h: 100 }, { x: 430, y: 760, w: 60, h: 100 }],
    },
    {
        name: 'Камера охлаждения',
        sector: 'Реакторные залы',
        theme: 'reactor',
        guards: [
            { kind: 'spitter', x: 360, y: 420 },
            { kind: 'blinker', x: 170, y: 610 },
            { kind: 'blinker', x: 550, y: 610 },
            { kind: 'roller', x: 360, y: 840, axis: 'y', span: 90 },
            { kind: 'striker', x: 50, y: 700, side: 'left' },
        ],
        chests: [{ x: 100, y: 440 }, { x: 620, y: 900 }],
        spares: [],
        pillars: [{ x: 270, y: 620, w: 70, h: 150 }, { x: 450, y: 620, w: 70, h: 150 }],
    },
    {
        name: 'Парные кабели',
        sector: 'Реакторные залы',
        theme: 'reactor',
        guards: [
            { kind: 'spitter', x: 230, y: 400 },
            { kind: 'spitter', x: 490, y: 400 },
            { kind: 'blinker', x: 160, y: 700 },
            { kind: 'blinker', x: 560, y: 700 },
            { kind: 'weaver', x: 360, y: 500 },
            { kind: 'tank', x: 50, y: 800, side: 'left' },
        ],
        chests: [{ x: 360, y: 590 }, { x: 110, y: 930 }, { x: 610, y: 930 }],
        spares: [],
        pillars: [{ x: 310, y: 470, w: 60, h: 190 }, { x: 310, y: 850, w: 60, h: 190 }],
    },
    {
        name: 'Испытание ядра',
        sector: 'Реакторные залы',
        theme: 'reactor',
        guards: [
            { kind: 'roller', x: 360, y: 530, axis: 'x', span: 235 },
            { kind: 'roller', x: 360, y: 780, axis: 'x', span: 235 },
            { kind: 'blinker', x: 150, y: 440 },
            { kind: 'blinker', x: 570, y: 440 },
            { kind: 'spitter', x: 360, y: 950 },
            { kind: 'sniper', x: 650, y: 600, side: 'right' },
            { kind: 'weaver', x: 50, y: 700, side: 'left' },
        ],
        chests: [{ x: 110, y: 650 }, { x: 610, y: 650 }],
        spares: [{ x: 570, y: 1020 }],
        pillars: [{ x: 260, y: 680, w: 60, h: 130 }, { x: 460, y: 680, w: 60, h: 130 }],
    },
    {
        name: 'Предхранилище',
        sector: 'Глубокое хранилище',
        theme: 'vault',
        guards: [
            { kind: 'roller', x: 260, y: 550, axis: 'y', span: 150 },
            { kind: 'roller', x: 460, y: 760, axis: 'y', span: 160 },
            { kind: 'spitter', x: 360, y: 420 },
            { kind: 'blinker', x: 150, y: 850 },
            { kind: 'blinker', x: 570, y: 850 },
            { kind: 'striker', x: 50, y: 600, side: 'left' },
            { kind: 'striker', x: 650, y: 700, side: 'right' },
            { kind: 'stealth', x: 360, y: 350 },
            { kind: 'tank', x: 650, y: 850, side: 'right' },
        ],
        chests: [{ x: 110, y: 570 }, { x: 610, y: 570 }, { x: 360, y: 1000 }],
        spares: [{ x: 360, y: 890 }],
        pillars: [
            { x: 260, y: 660, w: 70, h: 80 },
            { x: 460, y: 660, w: 70, h: 80 },
            { x: 260, y: 900, w: 70, h: 80 },
            { x: 460, y: 900, w: 70, h: 80 },
        ],
    },
    {
        name: 'Глубокое хранилище',
        sector: 'Глубокое хранилище',
        theme: 'vault',
        guards: [{ kind: 'boss', x: 360, y: 510 }],
        chests: [{ x: 120, y: 700 }, { x: 600, y: 700 }],
        spares: [],
        pillars: [
            { x: 190, y: 640, w: 70, h: 130 },
            { x: 530, y: 640, w: 70, h: 130 },
            { x: 360, y: 820, w: 80, h: 80 },
        ],
    },
];

export const ROOM_BOUNDS = { left: 40, right: 680, top: 190, bottom: 1240 };
export const EXIT = { x: 360, y: 245 };

export type Language = 'auto' | 'ru' | 'en';
export type EffectiveLanguage = 'ru' | 'en';

let language: Language = 'auto';

export function detectedLanguage(): EffectiveLanguage
{
    if (typeof navigator === 'undefined') return 'en';
    const locales = [...(navigator.languages ?? []), navigator.language].filter(Boolean);
    return locales.some(locale => locale.toLowerCase().startsWith('ru')) ? 'ru' : 'en';
}

export function setLanguage(value: Language): void
{
    language = value;
}

export function getLanguage(): Language
{
    return language;
}

export function getEffectiveLanguage(): EffectiveLanguage
{
    return language === 'auto' ? detectedLanguage() : language;
}

const RU = {
    titleSubtitle: 'Маленькая команда. Огромная крепость.',
    raidFortress: 'Штурмовать крепость',
    steer: 'ПЕРЕТАСКИВАЙТЕ ДЛЯ УПРАВЛЕНИЯ',
    autoFire: 'БОТЫ СТРЕЛЯЮТ САМИ',
    saveSector: 'Сохранение и выбор зоны',
    empty: 'Пусто',
    slot: 'Слот',
    room: 'Уровень',
    score: 'Очки',
    mechs: 'Боты',
    continueRoom: 'Продолжить с уровня',
    continue: 'Продолжить',
    newRaid: 'Начать новый рейд',
    outerBarracks: 'Внешние казармы',
    reactorHalls: 'Реакторные залы',
    deepVault: 'Глубокое хранилище',
    title: 'Главное меню',
    temporarySaves: 'Сохранения временно доступны только в этой сессии.',
    language: 'Язык',
    autoLanguage: 'Авто',
    russian: 'Русский',
    english: 'English',
    paused: 'Пауза',
    resume: 'Продолжить',
    retryRoom: 'Повторить уровень',
    saveRaid: 'Сохранить рейд',
    betweenRooms: 'Между уровнями',
    roomCleared: 'Уровень зачищен!',
    madeItThrough: 'Вы прошли уровень.',
    fortress: 'Крепость',
    remain: 'осталось',
    treasure: 'Сокровища',
    enemyPoints: 'Очки за врагов',
    mechBonus: 'Бонус за ботов',
    clearBonus: 'Бонус за полную зачистку',
    spendableTreasure: 'Доступные сокровища',
    raidSaved: 'Рейд сохранён.',
    fasterFire: 'Быстрый огонь',
    maxed: 'максимум',
    bubble: 'Защитный пузырь',
    ready: 'готов',
    enterDeepVault: 'Войти в глубокое хранилище',
    enterRoom: 'Войти на уровень',
    squadDown: 'Отряд уничтожен',
    lostTinybots: 'потеряно ботов',
    raidSafe: 'Рейд сохранён. Повторите комнату со свежим отрядом.',
    saveAndSlots: 'Сохранить и открыть слоты',
    vaultSecured: 'Хранилище захвачено!',
    fortressDown: 'Карманные боты сокрушили крепость.',
    roomsCleared: 'Уровней зачистено',
    raidAgain: 'Новый рейд',
    bubbleReady: 'ПУЗЫРЬ ГОТОВ',
    wave: 'ВОЛНА',
    fireRate: 'СКОРОСТЬ ОГНЯ',
    shots: 'СНАРЯДЫ',
    enterExit: 'ВЫХОД ОТКРЫТ — ВХОДИТЕ',
    sound: 'Звук',
    off: 'выкл',
    on: 'вкл',
} as const;

const EN = {
    titleSubtitle: 'A tiny team. A very big vault.',
    raidFortress: 'Raid the Fortress',
    steer: 'DRAG TO STEER',
    autoFire: 'THE MECHS FIRE ON THEIR OWN',
    saveSector: 'Save and Sector Select',
    empty: 'Empty',
    slot: 'Slot',
    room: 'Level',
    score: 'Score',
    mechs: 'Mechs',
    continueRoom: 'Continue at Level',
    continue: 'Continue',
    newRaid: 'Start a New Raid',
    outerBarracks: 'Outer Barracks',
    reactorHalls: 'Reactor Halls',
    deepVault: 'The Deep Vault',
    title: 'Title',
    temporarySaves: 'Saves are temporary in this session.',
    language: 'Language',
    autoLanguage: 'Auto',
    russian: 'Русский',
    english: 'English',
    paused: 'Paused',
    resume: 'Resume',
    retryRoom: 'Retry Level',
    saveRaid: 'Save Raid',
    betweenRooms: 'Between Levels',
    roomCleared: 'Level cleared!',
    madeItThrough: 'You made it through the level.',
    fortress: 'Fortress',
    remain: 'mechs remain',
    treasure: 'Treasure',
    enemyPoints: 'Enemy points',
    mechBonus: 'Mech bonus',
    clearBonus: 'Full-clear bonus',
    spendableTreasure: 'Spendable treasure',
    raidSaved: 'Raid saved.',
    fasterFire: 'Faster Fire',
    maxed: 'Maxed',
    bubble: 'Protective Bubble',
    ready: 'ready',
    enterDeepVault: 'Enter The Deep Vault',
    enterRoom: 'Enter Level',
    squadDown: 'Squad Down',
    lostTinybots: 'Tinybots lost',
    raidSafe: 'The raid is safe. Retry this room with a fresh squad.',
    saveAndSlots: 'Save and Return to Slots',
    vaultSecured: 'Vault Secured!',
    fortressDown: 'The Tinybots brought the fortress down.',
    roomsCleared: 'Levels cleared',
    raidAgain: 'Raid Again',
    bubbleReady: 'BUBBLE READY',
    wave: 'WAVE',
    fireRate: 'FIRE RATE',
    shots: 'SHOTS',
    enterExit: 'EXIT OPEN — ENTER',
    sound: 'Sound',
    off: 'off',
    on: 'on',
} as const;

export type I18nKey = keyof typeof RU;

export function t(key: I18nKey): string
{
    return getEffectiveLanguage() === 'ru' ? RU[key] : EN[key];
}

const ROOM_NAMES_RU = [
    'Входные ворота',
    'Перекрёстный огонь',
    'Коридор патруля',
    'Камера охлаждения',
    'Парные кабели',
    'Испытание ядра',
    'Предхранилище',
    'Глубокое хранилище',
] as const;

const ROOM_NAMES_EN = [
    'Entry Gate',
    'Guardroom Crossfire',
    'Patrol Corridor',
    'Coolant Chamber',
    'Twin Conduits',
    'Core Gauntlet',
    'Vault Antechamber',
    'The Deep Vault',
] as const;

export function roomName(room: number): string
{
    const index = Math.max(1, Math.min(8, room)) - 1;
    return getEffectiveLanguage() === 'ru' ? ROOM_NAMES_RU[index] : ROOM_NAMES_EN[index];
}

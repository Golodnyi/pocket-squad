import { game } from '../engine.js';
import { getLanguage, setLanguage, t, type Language } from '../i18n.js';
import { raid, saveSettings } from '../raid.js';

let stopTheme: (() => void) | null = null;

export const Title = {
    name: 'title',
    enter(): void {
        const W = game.screen.width, H = game.screen.height;
        game.background.gradient('#15213b', '#55355f');
        stopTheme = game.sound.loop('theme');

        game.ui.label({ anchor: 'center', y: -430, w: W - 48, h: 170, text: 'Pocket Squad', style: 'heading' });
        game.text(t('titleSubtitle'), W / 2, 370, {
            size: 28,
            color: '#eaf6ff',
            stroke: { color: '#312849', width: 3 },
        });

        const idleSprites = [
            { sprite: game.spawn({ id: 'title-mech-red', texture: 'mech-red', x: 260, y: 565, layer: 'world', scale: 1.9 }), y: 565, scale: 1.9, phase: 0 },
            { sprite: game.spawn({ id: 'title-mech-yellow', texture: 'mech-yellow', x: 460, y: 545, layer: 'world', scale: 1.9 }), y: 545, scale: 1.9, phase: 1.4 },
            { sprite: game.spawn({ id: 'title-mech-green', texture: 'mech-green', x: 315, y: 660, layer: 'world', scale: 1.9 }), y: 660, scale: 1.9, phase: 2.8 },
            { sprite: game.spawn({ id: 'title-mech-blue', texture: 'mech-blue', x: 415, y: 660, layer: 'world', scale: 1.9 }), y: 660, scale: 1.9, phase: 4.2 },
            { sprite: game.spawn({ id: 'title-boss', texture: 'boss', x: W / 2, y: 870, layer: 'world', scale: 1.45 }), y: 870, scale: 1.45, phase: 0.7 },
            { sprite: game.spawn({ id: 'title-chest', texture: 'treasure-chest', x: W / 2, y: 1010, layer: 'world', scale: 1.5 }), y: 1010, scale: 1.5, phase: 2.1 },
        ];
        let idleTime = 0;
        game.step('title-idle', dt => {
            idleTime += dt;
            for (const { sprite, y, scale, phase } of idleSprites) {
                const breath = Math.sin(idleTime * 3 + phase);
                sprite.y = y + Math.sin(idleTime * 2.5 + phase) * 5;
                sprite.sx = scale * (1 + breath * 0.025);
                sprite.sy = scale * (1 - breath * 0.025);
            }
        });

        game.ui.button({
            anchor: 'center',
            y: H * 0.39,
            h: 96,
            text: t('raidFortress'),
            style: 'good',
            icon: 'play',
            onClick: () => game.scenes.go('select'),
        });
        game.ui.button({
            anchor: 'top-right',
            x: -18,
            y: 18,
            h: 56,
            style: 'flat',
            text: `${t('language')}: ${getLanguage() === 'auto' ? t('autoLanguage') : getLanguage() === 'ru' ? t('russian') : t('english')}`,
            icon: 'save',
            onClick: () => {
                const next: Record<Language, Language> = { auto: 'ru', ru: 'en', en: 'auto' };
                raid.language = next[getLanguage()];
                setLanguage(raid.language);
                saveSettings();
                game.scenes.go('title');
            },
        });
        game.text(`${t('steer')}  -  ${t('autoFire')}`, W / 2, H - 70, {
            size: 17,
            color: '#d8e6f4',
            stroke: { color: '#1d2340', width: 2 },
        });
    },
    exit(): void {
        stopTheme?.();
        stopTheme = null;
    },
};

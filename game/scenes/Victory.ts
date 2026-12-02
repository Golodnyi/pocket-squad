import { game } from '../engine.js';
import { lastResult, raid, saveRaid } from '../raid.js';
import { t } from '../i18n.js';

export const Victory = {
    name: 'victory',
    enter(): void {
        const W = game.screen.width, H = game.screen.height;
        game.background.gradient('#3c2555', '#8a5a62');
        game.spawn({ id: 'victory-boss', texture: 'boss', x: W / 2, y: 350, layer: 'world', tint: '#d6a64f' });
        game.spawn({ id: 'victory-chest', texture: 'treasure-chest', x: W / 2, y: 490, layer: 'world', scale: 1.4 });
        game.ui.label({ anchor: 'center', y: -435, w: W - 50, h: 150, text: t('vaultSecured'), style: 'heading' });
        game.text(t('fortressDown'), W / 2, 620, {
            size: 25,
            color: '#fff2d6',
            stroke: { color: '#352246', width: 3 },
        });
        game.text(`${t('score')} ${raid.score}     ${t('treasure')} ${raid.treasure}`, W / 2, 690, {
            size: 29,
            color: '#ffe28b',
            stroke: { color: '#352246', width: 3 },
        });
        game.text(`${t('roomsCleared')} ${raid.roomsCleared}  |  ${t('enemyPoints')} +${lastResult?.enemyPoints ?? 0}  |  ${t('mechs')} ${raid.mechCount}`, W / 2, 744, {
            size: 19,
            color: '#e8f4ff',
            stroke: { color: '#352246', width: 3 },
        });
        game.ui.button({
            anchor: 'center',
            y: 190,
            h: 76,
            text: t('saveRaid'),
            icon: 'save',
            onClick: () => saveRaid(),
        });
        game.ui.button({
            anchor: 'center',
            y: 290,
            h: 84,
            text: t('raidAgain'),
            style: 'good',
            icon: 'restart',
            onClick: () => game.scenes.go('select'),
        });
        game.ui.button({
            anchor: 'center',
            y: 390,
            h: 72,
            text: t('title'),
            icon: 'home',
            onClick: () => game.scenes.go('title'),
        });
        game.particles.burst({
            x: W / 2,
            y: H / 2,
            count: 36,
            layer: 'fx',
            frame: 'particle:star',
            blend: 'add',
            speed: [60, 180],
            lifespan: [0.8, 1.4],
            color: ['#fff0a8', '#8ff4de', '#f282b1'],
        });
    },
};

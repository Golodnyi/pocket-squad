import { game } from '../engine.js';
import { raid, retryRoom, saveRaid } from '../raid.js';
import { t } from '../i18n.js';

export const GameOver = {
    name: 'gameover',
    enter(): void {
        const W = game.screen.width, H = game.screen.height;
        game.background.gradient('#231c39', '#512f4c');
        game.ui.label({ anchor: 'center', y: -300, w: W - 50, h: 140, text: t('squadDown'), style: 'heading' });
        game.text(`${t('room')} ${raid.room} - ${raid.mechCount} ${t('lostTinybots')}`, W / 2, 440, {
            size: 28,
            color: '#fff0e7',
            stroke: { color: '#2b203d', width: 3 },
        });
        game.text(t('raidSafe'), W / 2, 500, {
            size: 20,
            color: '#e5d8ed',
            stroke: { color: '#2b203d', width: 2 },
        });
        game.ui.button({
            anchor: 'center',
            y: 80,
            h: 90,
            text: t('retryRoom'),
            style: 'good',
            icon: 'restart',
            onClick: () => {
                retryRoom();
                game.scenes.go('play');
            },
        });
        game.ui.button({
            anchor: 'center',
            y: 190,
            h: 72,
            text: t('saveAndSlots'),
            icon: 'save',
            onClick: () => {
                saveRaid();
                game.scenes.go('select');
            },
        });
        game.ui.button({
            anchor: 'center',
            y: 285,
            h: 72,
            text: t('title'),
            icon: 'home',
            onClick: () => game.scenes.go('title'),
        });
        game.step('gameover', () => {
            if (game.input.keyPressed('Space') || game.input.keyPressed('Enter')) {
                retryRoom();
                game.scenes.go('play');
            }
        });
        game.particles.burst({
            x: W / 2,
            y: H / 2,
            count: 16,
            layer: 'fx',
            frame: 'particle:spark',
            blend: 'add',
            speed: [50, 130],
            lifespan: [0.25, 0.55],
            color: ['#ffbd7a', '#f282b1'],
        });
    },
};

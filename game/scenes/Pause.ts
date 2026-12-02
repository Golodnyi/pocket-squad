import { game } from '../engine.js';
import { raid, retryRoom, saveRaid, saveSettings } from '../raid.js';
import { getLanguage, setLanguage, t, type Language } from '../i18n.js';

export const Pause = {
    name: 'pause',
    enter(): void {
        const W = game.screen.width;
        const menu = game.ui.window({
            anchor: 'center',
            w: Math.min(W - 96, 500),
            h: 'auto',
            title: t('paused'),
            titleHeight: 68,
            layout: { padding: 22, gap: 12, align: 'stretch' },
        });
        game.ui.button({ parent: menu, h: 76, text: t('resume'), style: 'good', icon: 'play', onClick: () => game.scenes.pop() });
        game.ui.button({
            parent: menu,
            h: 68,
            text: t('retryRoom'),
            icon: 'restart',
            onClick: () => {
                retryRoom();
                game.scenes.go('play');
            },
        });
        game.ui.button({
            parent: menu,
            h: 68,
            text: t('saveRaid'),
            icon: 'save',
            onClick: () => {
                saveRaid();
                game.scenes.pop();
            },
        });
        game.ui.muteButton({
            parent: menu,
            h: 64,
            onClick: () => {
                raid.muted = game.sound.muted;
                saveSettings();
            },
        });
        game.ui.button({
            parent: menu,
            h: 64,
            text: `${t('language')}: ${getLanguage() === 'auto' ? t('autoLanguage') : getLanguage() === 'ru' ? t('russian') : t('english')}`,
            icon: 'save',
            onClick: () => {
                const next: Record<Language, Language> = { auto: 'ru', ru: 'en', en: 'auto' };
                raid.language = next[getLanguage()];
                setLanguage(raid.language);
                saveSettings();
                game.scenes.go('pause');
            },
        });
        game.ui.button({ parent: menu, h: 64, text: t('title'), icon: 'home', onClick: () => game.scenes.go('title') });
        game.step('pause', () => {
            if (game.input.keyPressed('Escape') || game.input.keyPressed('KeyP')) game.scenes.pop();
        });
    },
};

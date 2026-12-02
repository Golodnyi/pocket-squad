import { game } from '../engine.js';
import { getSlots, loadRaid, startAtSector, startNewRaid } from '../raid.js';
import { t } from '../i18n.js';

let selectedSlot = 0;

export const Select = {
    name: 'select',
    enter(): void {
        const slots = getSlots();
        const selected = slots[selectedSlot];
        game.background.gradient('#1b2942', '#483355');
        const window = game.ui.window({
            anchor: 'center',
            w: 620,
            h: 'auto',
            title: t('saveSector'),
            titleHeight: 76,
            layout: { padding: 18, gap: 10, align: 'stretch' },
        });

        slots.forEach((slot, index) => {
            const description = slot
                ? `${t('room')} ${slot.room}  |  ${t('score')} ${slot.score}  |  ${t('mechs')}: ${slot.mechCount}`
                : t('empty');
            game.ui.button({
                parent: window,
                h: 68,
                text: `${t('slot')} ${index + 1}  -  ${description}`,
                style: index === selectedSlot ? 'good' : 'flat',
                icon: index === selectedSlot ? 'check' : 'save',
                onClick: () => {
                    selectedSlot = index;
                    game.scenes.go('select');
                },
            });
        });

        game.ui.button({
            parent: window,
            h: 68,
            text: selected ? `${t('continueRoom')} ${selected.room}` : t('continue'),
            style: 'good',
            icon: 'play',
            disabled: !selected,
            onClick: () => {
                if (loadRaid(selectedSlot)) game.scenes.go('play');
            },
        });
        game.ui.button({
            parent: window,
            h: 68,
            text: t('newRaid'),
            style: 'orange',
            icon: 'restart',
            onClick: () => {
                startNewRaid(selectedSlot);
                game.scenes.go('play');
            },
        });
        game.ui.button({
            parent: window,
            h: 58,
            text: t('title'),
            icon: 'home',
            onClick: () => game.scenes.go('title'),
        });
        if (!game.save.persistent) {
            game.ui.label({ parent: window, h: 38, text: t('temporarySaves'), style: 'warn' });
        }

    },
};

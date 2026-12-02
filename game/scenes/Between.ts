import { game } from '../engine.js';
import { buyBubble, buyFasterFiring, BUBBLE_COST, FIRE_UPGRADE_BASE_COST, lastResult, MAX_FIRE_UPGRADES, raid, saveRaid } from '../raid.js';
import { t } from '../i18n.js';

let savedNotice = false;

type UpgradeOption = {
    text: string;
    cost: number;
    icon: string;
    style: string;
    disabled: boolean;
    onClick: () => void;
};

function generateUpgradeOptions(): UpgradeOption[] {
    const options: UpgradeOption[] = [];
    
    // Faster firing upgrade
    if (raid.fasterFiring < MAX_FIRE_UPGRADES) {
        const fireCost = FIRE_UPGRADE_BASE_COST + raid.fasterFiring * 20;
        options.push({
            text: `${t('fasterFire')} - ${fireCost} ${t('treasure').toLowerCase()}`,
            cost: fireCost,
            icon: 'lightning',
            style: 'orange',
            disabled: raid.currency < fireCost,
            onClick: () => {
                if (buyFasterFiring()) game.scenes.go('between');
            },
        });
    }
    
    // Bubble upgrade
    if (!raid.bubble) {
        options.push({
            text: `${t('bubble')} - ${BUBBLE_COST} ${t('treasure').toLowerCase()}`,
            cost: BUBBLE_COST,
            icon: 'shield',
            style: 'blue',
            disabled: raid.currency < BUBBLE_COST,
            onClick: () => {
                if (buyBubble()) game.scenes.go('between');
            },
        });
    }
    
    // Spare mech
    if (raid.mechCount < 4) {
        const mechCost = 50;
        options.push({
            text: `${t('mechs')} +1 - ${mechCost} ${t('treasure').toLowerCase()}`,
            cost: mechCost,
            icon: 'lightning',
            style: 'good',
            disabled: raid.currency < mechCost,
            onClick: () => {
                raid.mechCount = Math.min(4, raid.mechCount + 1);
                raid.currency -= mechCost;
                saveRaid();
                game.scenes.go('between');
            },
        });
    }
    
    // Shield upgrade (permanent)
    const shieldCost = 80;
    options.push({
        text: `${t('bubble')} +2с - ${shieldCost} ${t('treasure').toLowerCase()}`,
        cost: shieldCost,
        icon: 'shield',
        style: 'blue',
        disabled: raid.currency < shieldCost,
        onClick: () => {
            raid.currency -= shieldCost;
            raid.bubble = true;
            saveRaid();
            game.scenes.go('between');
        },
    });
    
    // Fire rate upgrade
    const fireRateCost = 70;
    options.push({
        text: `${t('fireRate')} +10% - ${fireRateCost} ${t('treasure').toLowerCase()}`,
        cost: fireRateCost,
        icon: 'lightning',
        style: 'orange',
        disabled: raid.currency < fireRateCost,
        onClick: () => {
            raid.currency -= fireRateCost;
            raid.fasterFiring = Math.min(MAX_FIRE_UPGRADES, raid.fasterFiring + 1);
            saveRaid();
            game.scenes.go('between');
        },
    });
    
    // Combo bonus
    const comboCost = 60;
    options.push({
        text: `${t('score')} +bonus - ${comboCost} ${t('treasure').toLowerCase()}`,
        cost: comboCost,
        icon: 'lightning',
        style: 'orange',
        disabled: raid.currency < comboCost,
        onClick: () => {
            raid.currency -= comboCost;
            raid.score += 100;
            saveRaid();
            game.scenes.go('between');
        },
    });
    
    // Shuffle and pick 3 using game.rng
    for (let i = options.length - 1; i > 0; i--) {
        const j = game.rng.int(0, i);
        [options[i], options[j]] = [options[j], options[i]];
    }
    
    return options.slice(0, 3);
}

export const Between = {
    name: 'between',
    enter(): void {
        const result = lastResult;
        game.background.gradient('#20334a', '#493555');
        const window = game.ui.window({
            anchor: 'center',
            w: 600,
            h: 'auto',
            title: t('betweenRooms'),
            titleHeight: 76,
            layout: { padding: 20, gap: 10, align: 'stretch' },
        });

        game.ui.label({
            parent: window,
            h: 52,
            text: result?.cleared ? t('roomCleared') : t('madeItThrough'),
            style: 'heading',
        });
        game.ui.label({
            parent: window,
            h: 44,
            text: `${result?.name ?? t('fortress')}  |  ${result?.survivors ?? raid.mechCount} ${t('remain')}`,
            style: 'flat',
        });
        game.ui.label({
            parent: window,
            h: 44,
            text: `${t('treasure')} +${result?.loot ?? 0}  |  ${t('enemyPoints')} +${result?.enemyPoints ?? 0}`,
            style: 'flat',
        });
        game.ui.label({
            parent: window,
            h: 44,
            text: `${t('mechBonus')} +${result?.survivorBonus ?? 0}  |  ${t('clearBonus')} +${result?.clearBonus ?? 0}`,
            style: 'flat',
        });
        game.ui.label({
            parent: window,
            h: 38,
            text: `${t('score')} ${raid.score}   ${t('spendableTreasure')} ${raid.currency}`,
            style: 'flat',
        });
        if (savedNotice) {
            game.ui.label({ parent: window, h: 32, text: t('raidSaved'), style: 'good' });
            savedNotice = false;
        }

        // Generate 3 random upgrade options
        const upgrades = generateUpgradeOptions();
        for (const upgrade of upgrades) {
            game.ui.button({
                parent: window,
                h: 68,
                text: upgrade.text,
                icon: upgrade.icon,
                disabled: upgrade.disabled,
                onClick: upgrade.onClick,
            });
        }

        game.ui.button({
            parent: window,
            h: 60,
            text: t('saveRaid'),
            icon: 'save',
            onClick: () => {
                saveRaid();
                savedNotice = true;
                game.scenes.go('between');
            },
        });
        game.ui.button({
            parent: window,
            h: 78,
            text: raid.room === 8 ? t('enterDeepVault') : `${t('enterRoom')} ${raid.room}`,
            style: 'good',
            icon: 'next',
            onClick: () => game.scenes.go('play'),
        });
    },
};

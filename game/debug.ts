import { game } from './engine.js';
import { liveActions, raid, saveRaid } from './raid.js';

function enable(name: string, value: string): string
{
    if (value !== 'on' && value !== 'off') return `используйте ${name} on или off`;
    const enabled = value === 'on';
    if (name === 'infinite-mechs') raid.debug.infiniteMechs = enabled;
    else if (name === 'invincible') raid.debug.invincible = enabled;
    else if (name === 'one-hit-guards') raid.debug.oneHitGuards = enabled;
    else raid.debug.slowMotion = enabled;
    return `${name} ${value}`;
}

function laterInPlay(action: 'winRoom' | 'loseMech' | 'loseRoom'): string
{
    if (liveActions) return liveActions[action]();
    game.scenes.go('play');
    game.after(0.2, () => {
        if (liveActions) liveActions[action]();
    });
    return `запуск комнаты ${raid.room}`;
}

export function addDebugControls(): void
{
    game.inspect.state(() => raid);

    game.cheats.add({
        name: 'room',
        does: 'Перейти в комнату n с полным отрядом',
        args: 'n: от 1 до 8',
        run: value => {
            const room = Number(value);
            if (!Number.isInteger(room) || room < 1 || room > 8) return 'комната должна быть от 1 до 8';
            raid.room = room;
            raid.highestRoom = Math.max(raid.highestRoom, room);
            raid.roomsCleared = room - 1;
            raid.score = (room - 1) * 250;
            raid.treasure = (room - 1) * 35;
            raid.currency = (room - 1) * 20;
            raid.fasterFiring = Math.min(4, Math.floor((room - 1) / 2));
            raid.bubble = room >= 4;
            raid.mechCount = 4;
            raid.activeMechs = 4;
            saveRaid();
            game.scenes.go('play');
            return `room ${room}`;
        },
    });

    game.cheats.add({
        name: 'victory',
        does: 'Показать экран победы в хранилище',
        run: () => {
            raid.room = 8;
            raid.highestRoom = 8;
            raid.roomsCleared = 8;
            raid.score = Math.max(raid.score, 1800);
            raid.mechCount = 3;
            raid.activeMechs = 3;
            saveRaid();
            game.scenes.go('victory');
            return 'vault secured';
        },
    });

    game.cheats.add({
        name: 'game-over',
        does: 'Показать экран повтора текущей комнаты',
        run: () => {
            raid.activeMechs = 0;
            game.scenes.go('gameover');
            return `поражение в комнате ${raid.room}`;
        },
    });

    game.cheats.add({
        name: 'give',
        does: 'Выдать улучшение, пузырь или запасного бота',
        args: 'faster-firing, bubble или spare-mech',
        run: item => {
            if (liveActions) return liveActions.give(item ?? '');
            if (item === 'faster-firing') raid.fasterFiring = Math.min(4, raid.fasterFiring + 1);
            else if (item === 'bubble') raid.bubble = true;
            else if (item === 'spare-mech') {
                if (raid.mechCount < 4) raid.mechCount += 1;
                raid.activeMechs = raid.mechCount;
            } else return `неизвестный предмет ${item ?? ''}`;
            saveRaid();
            return `${item} готов`;
        },
    });

    game.cheats.add({
        name: 'give-treasure',
        does: 'Добавить сокровища и очки',
        args: 'amount: целое число от 1',
        run: value => {
            const amount = Number(value);
            if (!Number.isInteger(amount) || amount < 1) return 'amount должно быть целым числом от 1';
            if (liveActions) return liveActions.giveTreasure(amount);
            raid.treasure += amount;
            raid.currency += amount;
            raid.score += amount;
            saveRaid();
            return `treasure +${amount}`;
        },
    });

    game.cheats.add({
        name: 'infinite-mechs',
        does: 'Держать в отряде четырёх ботов',
        args: 'on или off',
        on: () => raid.debug.infiniteMechs,
        run: value => enable('infinite-mechs', value ?? ''),
    });
    game.cheats.add({
        name: 'invincible',
        does: 'Игнорировать выстрелы, пузыри и катящихся охранников',
        args: 'on или off',
        on: () => raid.debug.invincible,
        run: value => enable('invincible', value ?? ''),
    });
    game.cheats.add({
        name: 'one-hit-guards',
        does: 'Убивать охранников одним выстрелом',
        args: 'on или off',
        on: () => raid.debug.oneHitGuards,
        run: value => enable('one-hit-guards', value ?? ''),
    });
    game.cheats.add({
        name: 'slow-motion',
        does: 'Замедлить комнату для проверки траекторий',
        args: 'on или off',
        on: () => raid.debug.slowMotion,
        run: value => enable('slow-motion', value ?? ''),
    });
    game.cheats.add({ name: 'win-room', does: 'Зачистить комнату обычным способом', run: () => laterInPlay('winRoom') });
    game.cheats.add({ name: 'lose-mech', does: 'Вывести из строя одного бота', run: () => laterInPlay('loseMech') });
    game.cheats.add({ name: 'lose-room', does: 'Уничтожить весь отряд', run: () => laterInPlay('loseRoom') });
}

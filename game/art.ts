import { game } from './engine.js';

/**
 * Все изображения, которые игра рисует по имени. main.ts вызывает эту функцию один раз перед первой сценой;
 * спрайт показывает изображение через `texture: 'name'` (docs/make-a-2d-game.md, раздел Pictures).
 * Для изображения из файла здесь ничего делать не нужно: используйте ключ из assets.json.
 *
 *   game.paint('coin', 32, 32, ctx => { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(16, 16, 14, 0, Math.PI * 2); ctx.fill(); });
 *   game.paint('bird', 40, 30, (ctx, i) => { ... }, { frames: 4 });
 *   game.pixels('heart', ['.R.R.', 'RRRRR', '.RRR.', '..R..'], { R: '#ff3355' }, 4);
 */
export function paintArt(): void
{
    const roundedRect = (
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        width: number,
        height: number,
        radius: number,
        color: string,
    ): void => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, radius);
        ctx.fill();
    };

    const tile = (key: string, base: string, line: string, light: string): void => {
        game.paint(key, 80, 80, ctx => {
            ctx.fillStyle = base;
            ctx.fillRect(0, 0, 80, 80);
            ctx.fillStyle = line;
            ctx.fillRect(0, 0, 80, 3);
            ctx.fillRect(0, 0, 3, 80);
            ctx.fillStyle = light;
            ctx.fillRect(9, 10, 5, 5);
            ctx.fillRect(64, 64, 7, 3);
            ctx.strokeStyle = `${line}88`;
            ctx.lineWidth = 2;
            ctx.strokeRect(8, 8, 64, 64);
        });
    };

    tile('tile-outer', '#71859a', '#53677e', '#b6c8d5');
    tile('tile-reactor', '#294a61', '#1b344c', '#44bdc0');
    tile('tile-vault', '#594063', '#3c2a52', '#d2a951');

    game.paint('wall', 80, 52, ctx => {
        ctx.fillStyle = '#342749';
        ctx.fillRect(0, 5, 80, 47);
        ctx.fillStyle = '#604879';
        ctx.fillRect(0, 1, 80, 12);
        ctx.fillStyle = '#a482bb';
        ctx.fillRect(4, 3, 72, 4);
        ctx.fillStyle = '#241a38';
        ctx.fillRect(8, 18, 64, 5);
        ctx.fillRect(8, 35, 64, 5);
        ctx.fillStyle = '#80649a';
        ctx.fillRect(12, 24, 10, 8);
        ctx.fillRect(34, 24, 12, 8);
        ctx.fillRect(58, 24, 10, 8);
    });

    game.paint('pillar', 70, 70, ctx => {
        ctx.fillStyle = '#231b33';
        ctx.fillRect(5, 8, 60, 58);
        ctx.fillStyle = '#49365f';
        ctx.fillRect(4, 4, 62, 54);
        ctx.fillStyle = '#9270a7';
        ctx.fillRect(8, 7, 54, 7);
        ctx.fillStyle = '#302342';
        ctx.fillRect(12, 20, 46, 31);
        ctx.fillStyle = '#705585';
        ctx.fillRect(16, 24, 38, 6);
        ctx.fillRect(16, 39, 38, 5);
        ctx.fillStyle = '#c391da';
        ctx.fillRect(11, 57, 48, 4);
    });

    game.paint('door-closed', 76, 56, ctx => {
        ctx.fillStyle = '#281d3a';
        ctx.fillRect(4, 4, 68, 52);
        ctx.fillStyle = '#74538f';
        ctx.fillRect(8, 8, 60, 46);
        ctx.fillStyle = '#ffca69';
        ctx.fillRect(14, 14, 48, 36);
        ctx.fillStyle = '#39284a';
        ctx.fillRect(22, 18, 36, 32);
        ctx.fillStyle = '#f66f87';
        ctx.fillRect(29, 22, 22, 23);
        ctx.fillStyle = '#fff2b0';
        ctx.fillRect(35, 31, 8, 8);
    });

    game.paint('door-open', 76, 56, ctx => {
        ctx.fillStyle = '#281d3a';
        ctx.fillRect(4, 4, 68, 52);
        ctx.fillStyle = '#74538f';
        ctx.fillRect(8, 8, 60, 46);
        ctx.fillStyle = '#ffd774';
        ctx.fillRect(12, 12, 10, 42);
        ctx.fillRect(58, 12, 10, 42);
        ctx.fillStyle = '#8ff4de';
        ctx.fillRect(24, 12, 32, 42);
        ctx.fillStyle = '#fff5c9';
        ctx.fillRect(28, 16, 24, 34);
    });

    // Giant palace door for exit
    game.paint('exit-door-open', 120, 200, ctx => {
        // Dark frame
        ctx.fillStyle = '#1a1028';
        ctx.fillRect(0, 0, 120, 200);
        // Outer frame border
        ctx.fillStyle = '#4a3060';
        ctx.fillRect(4, 4, 112, 192);
        // Inner frame
        ctx.fillStyle = '#6a4080';
        ctx.fillRect(10, 10, 100, 180);
        // Gold trim
        ctx.fillStyle = '#d4a030';
        ctx.fillRect(14, 14, 92, 172);
        // Door panels (two halves)
        ctx.fillStyle = '#8a6020';
        ctx.fillRect(16, 16, 42, 168);
        ctx.fillRect(62, 16, 42, 168);
        // Panel details
        ctx.fillStyle = '#a07030';
        ctx.fillRect(20, 20, 34, 70);
        ctx.fillRect(66, 20, 34, 70);
        ctx.fillRect(20, 110, 34, 70);
        ctx.fillRect(66, 110, 34, 70);
        // Glowing portal inside
        ctx.fillStyle = '#8ff4de';
        ctx.fillRect(22, 22, 28, 64);
        ctx.fillRect(70, 22, 28, 64);
        ctx.fillRect(22, 116, 28, 64);
        ctx.fillRect(70, 116, 28, 64);
        // Bright center glow
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(28, 30, 16, 48);
        ctx.fillRect(76, 30, 16, 48);
        // Door handles
        ctx.fillStyle = '#ffd774';
        ctx.fillRect(54, 90, 12, 6);
        ctx.fillRect(54, 104, 12, 6);
    });

    // Giant palace door frame (walls around door)
    game.paint('exit-frame', 200, 240, ctx => {
        // Dark background
        ctx.fillStyle = '#0a0818';
        ctx.fillRect(0, 0, 200, 240);
        // Outer wall
        ctx.fillStyle = '#2a1840';
        ctx.fillRect(0, 0, 200, 240);
        // Wall border
        ctx.fillStyle = '#4a3060';
        ctx.fillRect(0, 0, 200, 12);
        ctx.fillRect(0, 228, 200, 12);
        ctx.fillRect(0, 0, 12, 240);
        ctx.fillRect(188, 0, 12, 240);
        // Inner wall
        ctx.fillStyle = '#6a4080';
        ctx.fillRect(12, 12, 176, 216);
        // Gold trim
        ctx.fillStyle = '#d4a030';
        ctx.fillRect(16, 16, 168, 208);
        // Corner decorations
        ctx.fillStyle = '#ffd774';
        ctx.fillRect(16, 16, 20, 20);
        ctx.fillRect(164, 16, 20, 20);
        ctx.fillRect(16, 204, 20, 20);
        ctx.fillRect(164, 204, 20, 20);
        // Pillars on sides
        ctx.fillStyle = '#8a6020';
        ctx.fillRect(20, 20, 12, 200);
        ctx.fillRect(168, 20, 12, 200);
    });

    game.paint('leader-marker', 48, 48, ctx => {
        ctx.strokeStyle = '#fff3a1';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(24, 24, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fff3a155';
        ctx.beginPath();
        ctx.arc(24, 24, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(21, 21, 6, 6);
    });

    const mech = (key: string, color: string, shade: string): void => {
        game.paint(key, 48, 48, ctx => {
            roundedRect(ctx, 5, 32, 13, 9, 4, '#1c2236');
            roundedRect(ctx, 30, 32, 13, 9, 4, '#1c2236');
            roundedRect(ctx, 5, 15, 38, 27, 11, shade);
            roundedRect(ctx, 7, 9, 34, 28, 10, color);
            roundedRect(ctx, 12, 12, 19, 4, 2, '#ffffff88');

            ctx.fillStyle = '#f8f6df';
            ctx.beginPath();
            ctx.ellipse(17, 22, 5, 6, 0, 0, Math.PI * 2);
            ctx.ellipse(31, 22, 5, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#252c43';
            ctx.beginPath();
            ctx.arc(18, 23, 2.5, 0, Math.PI * 2);
            ctx.arc(32, 23, 2.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = shade;
            ctx.lineWidth = 2.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(20, 31);
            ctx.quadraticCurveTo(24, 34, 28, 31);
            ctx.stroke();
            roundedRect(ctx, 20, 37, 8, 5, 2, '#d7e8f4');
        });
    };
    mech('mech-red', '#f45f68', '#a8344c');
    mech('mech-yellow', '#ffd45c', '#b8792b');
    mech('mech-green', '#62dda0', '#258568');
    mech('mech-blue', '#65b9ff', '#386eb3');

    game.paint('blinker', 52, 48, ctx => {
        roundedRect(ctx, 5, 16, 42, 29, 13, '#d35452');
        roundedRect(ctx, 8, 8, 36, 31, 13, '#f28b44');
        ctx.fillStyle = '#aeea66';
        ctx.beginPath();
        ctx.ellipse(26, 24, 15, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff7de';
        ctx.beginPath();
        ctx.ellipse(18, 22, 5, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(34, 22, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#29243b';
        ctx.beginPath();
        ctx.arc(19, 23, 2.5, 0, Math.PI * 2);
        ctx.arc(35, 23, 2.5, 0, Math.PI * 2);
        ctx.fill();
        roundedRect(ctx, 20, 32, 12, 4, 2, '#aa472f');
        roundedRect(ctx, 2, 22, 7, 13, 3, '#ffc469');
        roundedRect(ctx, 43, 22, 7, 13, 3, '#ffc469');
    });

    game.paint('roller', 48, 48, ctx => {
        ctx.fillStyle = '#29223b';
        ctx.beginPath();
        ctx.arc(24, 25, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff9b43';
        ctx.beginPath();
        ctx.arc(24, 23, 19, 0, Math.PI * 2);
        ctx.fill();
        roundedRect(ctx, 13, 10, 22, 6, 3, '#ffd56c');
        ctx.fillStyle = '#fff8df';
        ctx.beginPath();
        ctx.ellipse(18, 22, 5, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(30, 22, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#30233d';
        ctx.beginPath();
        ctx.arc(19, 23, 2.5, 0, Math.PI * 2);
        ctx.arc(31, 23, 2.5, 0, Math.PI * 2);
        ctx.fill();
        roundedRect(ctx, 18, 32, 13, 5, 2.5, '#d85849');
    });

    game.paint('spitter', 54, 48, ctx => {
        roundedRect(ctx, 6, 15, 43, 30, 14, '#355a44');
        roundedRect(ctx, 7, 8, 40, 31, 14, '#9ddb52');
        ctx.fillStyle = '#e9ff9d';
        ctx.beginPath();
        ctx.ellipse(19, 22, 6, 7, 0, 0, Math.PI * 2);
        ctx.ellipse(36, 22, 6, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#29364a';
        ctx.beginPath();
        ctx.arc(20, 23, 3, 0, Math.PI * 2);
        ctx.arc(37, 23, 3, 0, Math.PI * 2);
        ctx.fill();
        roundedRect(ctx, 21, 32, 15, 5, 2.5, '#43743f');
        roundedRect(ctx, 2, 25, 8, 11, 4, '#d8ff72');
        roundedRect(ctx, 44, 25, 8, 11, 4, '#d8ff72');
    });

    game.paint('striker', 50, 48, ctx => {
        // Angular, aggressive shape — sharp triangle body
        ctx.fillStyle = '#1a2a4a';
        ctx.beginPath();
        ctx.moveTo(25, 5);
        ctx.lineTo(45, 42);
        ctx.lineTo(5, 42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#4a90d9';
        ctx.beginPath();
        ctx.moveTo(25, 10);
        ctx.lineTo(40, 38);
        ctx.lineTo(10, 38);
        ctx.closePath();
        ctx.fill();
        // Visor
        ctx.fillStyle = '#00e5ff';
        ctx.beginPath();
        ctx.moveTo(25, 14);
        ctx.lineTo(34, 24);
        ctx.lineTo(16, 24);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(25, 20, 3, 0, Math.PI * 2);
        ctx.fill();
        // Engine glow
        ctx.fillStyle = '#ff6b35';
        roundedRect(ctx, 18, 40, 14, 5, 2, '#ff6b35');
        ctx.fillStyle = '#ffaa55';
        roundedRect(ctx, 20, 41, 10, 3, 1, '#ffaa55');
    });

    game.paint('weaver', 50, 48, ctx => {
        // Wavy, serpentine shape — purple and electric
        ctx.fillStyle = '#2a1a4a';
        ctx.beginPath();
        ctx.arc(25, 24, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9b59b6';
        ctx.beginPath();
        ctx.arc(25, 22, 18, 0, Math.PI * 2);
        ctx.fill();
        // Wavy body lines
        ctx.strokeStyle = '#d4a5e5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(10, 18);
        ctx.quadraticCurveTo(17, 12, 25, 18);
        ctx.quadraticCurveTo(33, 24, 40, 18);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(10, 30);
        ctx.quadraticCurveTo(17, 36, 25, 30);
        ctx.quadraticCurveTo(33, 24, 40, 30);
        ctx.stroke();
        // Eyes — slanted, cunning look
        ctx.fillStyle = '#ffdd57';
        ctx.beginPath();
        ctx.ellipse(18, 21, 4, 5, -0.2, 0, Math.PI * 2);
        ctx.ellipse(32, 21, 4, 5, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1a0a2a';
        ctx.beginPath();
        ctx.arc(19, 22, 2, 0, Math.PI * 2);
        ctx.arc(33, 22, 2, 0, Math.PI * 2);
        ctx.fill();
        // Mouth
        ctx.strokeStyle = '#6c3483';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(20, 32);
        ctx.quadraticCurveTo(25, 36, 30, 32);
        ctx.stroke();
    });

    game.paint('tank', 56, 52, ctx => {
        // Heavy, armored — thick plates, small eyes
        ctx.fillStyle = '#2a2a3a';
        ctx.fillRect(4, 8, 48, 42);
        ctx.fillStyle = '#5a5a7a';
        ctx.fillRect(6, 10, 44, 38);
        // Armor plates
        ctx.fillStyle = '#7a7a9a';
        ctx.fillRect(8, 12, 40, 8);
        ctx.fillRect(8, 32, 40, 8);
        // Eyes — small, menacing
        ctx.fillStyle = '#ff3333';
        ctx.beginPath();
        ctx.arc(20, 24, 3, 0, Math.PI * 2);
        ctx.arc(36, 24, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff6666';
        ctx.beginPath();
        ctx.arc(20, 24, 1.5, 0, Math.PI * 2);
        ctx.arc(36, 24, 1.5, 0, Math.PI * 2);
        ctx.fill();
        // Cannon
        ctx.fillStyle = '#4a4a6a';
        ctx.fillRect(22, 44, 12, 8);
        ctx.fillStyle = '#6a6a8a';
        ctx.fillRect(24, 46, 8, 4);
    });

    game.paint('sniper', 48, 52, ctx => {
        // Tall, thin — long barrel, single eye
        ctx.fillStyle = '#1a3a2a';
        ctx.fillRect(18, 4, 12, 44);
        ctx.fillStyle = '#3a7a5a';
        ctx.fillRect(20, 6, 8, 40);
        // Long barrel
        ctx.fillStyle = '#2a5a3a';
        ctx.fillRect(22, 44, 4, 8);
        ctx.fillStyle = '#4a9a6a';
        ctx.fillRect(23, 46, 2, 5);
        // Single eye
        ctx.fillStyle = '#ffdd00';
        ctx.beginPath();
        ctx.arc(24, 18, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.arc(24, 18, 2.5, 0, Math.PI * 2);
        ctx.fill();
        // Antenna
        ctx.strokeStyle = '#5aaa7a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(24, 6);
        ctx.lineTo(24, 0);
        ctx.stroke();
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(24, 0, 2, 0, Math.PI * 2);
        ctx.fill();
    });

    game.paint('stealth', 48, 48, ctx => {
        // Semi-transparent, ghostly — barely visible
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = '#4a3a6a';
        ctx.beginPath();
        ctx.moveTo(24, 4);
        ctx.quadraticCurveTo(44, 16, 44, 32);
        ctx.quadraticCurveTo(44, 44, 24, 44);
        ctx.quadraticCurveTo(4, 44, 4, 32);
        ctx.quadraticCurveTo(4, 16, 24, 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#7a5aaa';
        ctx.beginPath();
        ctx.moveTo(24, 10);
        ctx.quadraticCurveTo(38, 20, 38, 32);
        ctx.quadraticCurveTo(38, 40, 24, 40);
        ctx.quadraticCurveTo(10, 40, 10, 32);
        ctx.quadraticCurveTo(10, 20, 24, 10);
        ctx.closePath();
        ctx.fill();
        // Eyes — glowing
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#cc88ff';
        ctx.beginPath();
        ctx.arc(18, 24, 3, 0, Math.PI * 2);
        ctx.arc(30, 24, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(18, 24, 1.5, 0, Math.PI * 2);
        ctx.arc(30, 24, 1.5, 0, Math.PI * 2);
        ctx.fill();
    });

    game.paint('mini-boss', 72, 64, ctx => {
        // Large, intimidating — multiple weapons
        ctx.fillStyle = '#3a1a2a';
        ctx.fillRect(4, 10, 64, 50);
        ctx.fillStyle = '#8a2a4a';
        ctx.fillRect(8, 14, 56, 42);
        // Armor details
        ctx.fillStyle = '#aa4a6a';
        ctx.fillRect(12, 18, 48, 6);
        ctx.fillRect(12, 44, 48, 6);
        // Eyes — triple
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.arc(24, 30, 5, 0, Math.PI * 2);
        ctx.arc(36, 30, 5, 0, Math.PI * 2);
        ctx.arc(30, 22, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1a0a0a';
        ctx.beginPath();
        ctx.arc(24, 30, 2.5, 0, Math.PI * 2);
        ctx.arc(36, 30, 2.5, 0, Math.PI * 2);
        ctx.arc(30, 22, 2, 0, Math.PI * 2);
        ctx.fill();
        // Cannons
        ctx.fillStyle = '#5a2a3a';
        ctx.fillRect(4, 28, 8, 12);
        ctx.fillRect(60, 28, 8, 12);
    });

    game.paint('boss', 112, 96, ctx => {
        ctx.fillStyle = '#322346';
        ctx.fillRect(10, 22, 92, 66);
        ctx.fillStyle = '#654779';
        ctx.fillRect(6, 13, 100, 65);
        ctx.fillStyle = '#c7a049';
        ctx.fillRect(14, 8, 84, 16);
        ctx.fillStyle = '#f3d170';
        ctx.fillRect(20, 11, 72, 6);
        ctx.fillStyle = '#4d3668';
        ctx.fillRect(18, 26, 76, 44);
        ctx.fillStyle = '#fff5db';
        ctx.fillRect(23, 28, 16, 16);
        ctx.fillRect(73, 28, 16, 16);
        ctx.fillStyle = '#352342';
        ctx.fillRect(28, 33, 7, 7);
        ctx.fillRect(77, 33, 7, 7);
        ctx.fillStyle = '#f5ae50';
        ctx.fillRect(40, 50, 32, 19);
        ctx.fillStyle = '#67394e';
        ctx.fillRect(46, 54, 20, 11);
        ctx.fillStyle = '#c391da';
        ctx.fillRect(0, 35, 14, 33);
        ctx.fillRect(98, 35, 14, 33);
        ctx.fillStyle = '#30203f';
        ctx.fillRect(18, 75, 24, 13);
        ctx.fillRect(70, 75, 24, 13);
    });

    game.paint('boss-core', 36, 36, ctx => {
        ctx.fillStyle = '#ff486c';
        ctx.beginPath();
        ctx.arc(18, 18, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff2a3';
        ctx.beginPath();
        ctx.arc(18, 18, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(15, 12, 6, 12);
    });

    game.paint('treasure-chest', 46, 40, ctx => {
        ctx.fillStyle = '#35264d';
        ctx.fillRect(4, 12, 38, 26);
        ctx.fillStyle = '#2777a4';
        ctx.fillRect(5, 20, 36, 17);
        ctx.fillStyle = '#ffd15f';
        ctx.fillRect(3, 10, 40, 15);
        ctx.fillStyle = '#fff0a0';
        ctx.fillRect(9, 12, 28, 5);
        ctx.fillStyle = '#d18b3f';
        ctx.fillRect(20, 17, 7, 20);
        ctx.fillStyle = '#fff1b1';
        ctx.fillRect(21, 23, 5, 8);
        ctx.fillStyle = '#a75d3e';
        ctx.fillRect(7, 34, 8, 4);
        ctx.fillRect(31, 34, 8, 4);
    });

    game.paint('spare-bubble', 42, 48, ctx => {
        ctx.strokeStyle = '#8ff4de';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(21, 21, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#55d6e977';
        ctx.beginPath();
        ctx.arc(21, 21, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd45c';
        ctx.fillRect(12, 17, 18, 18);
        ctx.fillStyle = '#fff5db';
        ctx.fillRect(14, 20, 5, 5);
        ctx.fillRect(23, 20, 5, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(13, 7, 5, 3);
    });

    game.paint('bonus-rapid-fire', 42, 42, ctx => {
        ctx.fillStyle = '#392d4f';
        ctx.beginPath();
        ctx.arc(21, 21, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffb34f';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#fff0a0';
        ctx.beginPath();
        ctx.moveTo(24, 4);
        ctx.lineTo(12, 23);
        ctx.lineTo(20, 23);
        ctx.lineTo(17, 38);
        ctx.lineTo(31, 18);
        ctx.lineTo(23, 18);
        ctx.closePath();
        ctx.fill();
    });

    game.paint('bonus-multi-shot', 42, 42, ctx => {
        ctx.fillStyle = '#263d55';
        ctx.beginPath();
        ctx.arc(21, 21, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#73fff2';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(21, 21, 4, 0, Math.PI * 2);
        ctx.arc(11, 12, 3, 0, Math.PI * 2);
        ctx.arc(31, 12, 3, 0, Math.PI * 2);
        ctx.arc(11, 30, 3, 0, Math.PI * 2);
        ctx.arc(31, 30, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    game.paint('bonus-shield', 42, 42, ctx => {
        ctx.fillStyle = '#1a3a5a';
        ctx.beginPath();
        ctx.arc(21, 21, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#44aaff';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Shield icon
        ctx.fillStyle = '#44aaff';
        ctx.beginPath();
        ctx.moveTo(21, 6);
        ctx.lineTo(32, 14);
        ctx.lineTo(32, 24);
        ctx.quadraticCurveTo(32, 34, 21, 38);
        ctx.quadraticCurveTo(10, 34, 10, 24);
        ctx.lineTo(10, 14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#88ccff';
        ctx.beginPath();
        ctx.moveTo(21, 10);
        ctx.lineTo(28, 16);
        ctx.lineTo(28, 23);
        ctx.quadraticCurveTo(28, 30, 21, 33);
        ctx.quadraticCurveTo(14, 30, 14, 23);
        ctx.lineTo(14, 16);
        ctx.closePath();
        ctx.fill();
    });

    game.paint('bonus-slow', 42, 42, ctx => {
        ctx.fillStyle = '#2a1a4a';
        ctx.beginPath();
        ctx.arc(21, 21, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#aa66ff';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Clock icon
        ctx.fillStyle = '#aa66ff';
        ctx.beginPath();
        ctx.arc(21, 21, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(21, 21, 10, 0, Math.PI * 2);
        ctx.fill();
        // Hands
        ctx.strokeStyle = '#aa66ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(21, 21);
        ctx.lineTo(21, 13);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(21, 21);
        ctx.lineTo(27, 21);
        ctx.stroke();
    });

    game.paint('bonus-marker', 42, 42, ctx => {
        ctx.fillStyle = '#3a2a1a';
        ctx.beginPath();
        ctx.arc(21, 21, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff8844';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Radar icon
        ctx.fillStyle = '#ff8844';
        ctx.beginPath();
        ctx.arc(21, 21, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(21, 21, 10, 0, Math.PI * 2);
        ctx.fill();
        // Sweep line
        ctx.strokeStyle = '#ff8844';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(21, 21);
        ctx.lineTo(30, 14);
        ctx.stroke();
        // Blips
        ctx.fillStyle = '#ff4422';
        ctx.beginPath();
        ctx.arc(16, 17, 2, 0, Math.PI * 2);
        ctx.arc(26, 24, 2, 0, Math.PI * 2);
        ctx.fill();
    });

    game.paint('bonus-fireline', 42, 42, ctx => {
        ctx.fillStyle = '#3a1a0a';
        ctx.beginPath();
        ctx.arc(21, 21, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff6622';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Fire lines
        ctx.fillStyle = '#ff6622';
        ctx.fillRect(8, 16, 26, 4);
        ctx.fillRect(10, 22, 22, 4);
        ctx.fillRect(12, 28, 18, 4);
        ctx.fillStyle = '#ffaa44';
        ctx.fillRect(10, 17, 22, 2);
        ctx.fillRect(12, 23, 18, 2);
        ctx.fillRect(14, 29, 14, 2);
    });

    game.paint('bolt-friendly', 16, 16, ctx => {
        ctx.fillStyle = '#74f3eb55';
        ctx.beginPath();
        ctx.arc(8, 8, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#73fff2';
        ctx.beginPath();
        ctx.arc(8, 8, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(6, 6, 3, 3);
    });

    game.paint('bolt-alien', 18, 18, ctx => {
        ctx.fillStyle = '#ff5d9955';
        ctx.beginPath();
        ctx.arc(9, 9, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff5d99';
        ctx.beginPath();
        ctx.arc(9, 9, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe5f1';
        ctx.fillRect(7, 7, 3, 3);
    });

    game.sound.defineAll({
        shot: { type: 'square', freq: 820, freqEnd: 540, duration: 0.07, volume: 0.15 },
        enemyShot: { type: 'sawtooth', freq: 320, freqEnd: 210, duration: 0.11, volume: 0.14 },
        hit: { type: 'noise', duration: 0.2, filter: { type: 'lowpass', freq: 1700, freqEnd: 240 }, volume: 0.28 },
        pop: { notes: [660, 880, 1180], duration: 0.16, type: 'triangle', volume: 0.2 },
        pickup: { notes: [660, 880, 1320], duration: 0.2, type: 'triangle', volume: 0.25 },
        clear: { notes: [523, 659, 784, 1047], duration: 0.3, type: 'triangle', volume: 0.2 },
        theme: [{ type: 'square', tempo: 126, notes: 'C4 G4 E4 G4 A4 G4 E4 D4 C4 G4 E4 G4 C5 B4 G4 E4', volume: 0.11 }],
    });
}

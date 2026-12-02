// Здесь запускается игра: сначала рисуются изображения, затем во время экрана загрузки загружаются файлы для заставки,
// регистрируются сцены и запускается заставка; пока она открыта, в фоне загружается остальная часть игры.
// Игра готова (`game.ready`), когда загрузка завершена.
// Каждый экран находится в отдельном файле в scenes/ и регистрируется ниже. Отладочные команды добавляются до первой сцены.
import { game } from './engine.js';
import assets from './assets.json';
import { paintArt } from './art.js';
import { addDebugControls } from './debug.js';
import { Title } from './scenes/Title.js';
import { Play } from './scenes/Play.js';
import { GameOver } from './scenes/GameOver.js';
import { Pause } from './scenes/Pause.js';
import { Select } from './scenes/Select.js';
import { Between } from './scenes/Between.js';
import { Victory } from './scenes/Victory.js';
import { loadSettings } from './raid.js';

paintArt();
// Используем встроенный шрифт интерфейса с поддержкой кириллицы.
await game.typography.prepare(['sans', 'sans-bold']);
await game.assets.load(assets, { pack: 'title' });

game.scenes.register(Title);
game.scenes.register(Select);
game.scenes.register(Play);
game.scenes.register(Between);
game.scenes.register(GameOver);
game.scenes.register(Pause);
game.scenes.register(Victory);
addDebugControls();

await game.start();
loadSettings();
game.scenes.go('title');

game.assets.load(assets, { pack: 'game' });

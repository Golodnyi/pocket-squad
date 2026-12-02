# Pocket Squad — Telegram Web App

## Домен игры: smar1kyand.temp.swtest.ru

### ✅ Домен доступен
- HTTP: http://smar1kyand.temp.swtest.ru — работает
- HTTPS: пока не настроен

---

## ⚠️ Загрузка файлов на домен

Сейчас на домене только `telegram/index.php`. Нужно загрузить папку `dist/`:

### Способ 1: FTP (рекомендуется)
1. Подключитесь к хостингу через FTP (FileZilla или другой клиент)
2. Загрузите **всё содержимое** папки `pocket-squad/dist/` в корень домена:
   - `game.js` → `smar1kyand.temp.swtest.ru/game.js`
   - `index.html` → `smar1kyand.temp.swtest.ru/index.html`
   - `text-shaper.wasm` → `smar1kyand.temp.swtest.ru/text-shaper.wasm`
3. Создайте папку `dist` и загрузите туда те же файлы

### Способ 2: Файловый менеджер хостинга
1. Зайдите в панель управления хостингом
2. Откройте файловый менеджер
3. Перейдите в корневую папку домена
4. Загрузите файлы из `pocket-squad/dist/`

---

## Проверка после загрузки

После загрузки проверьте:
- https://smar1kyand.temp.swtest.ru/dist/game.js — должен отдавать 200
- http://smar1kyand.temp.swtest.ru/telegram/index.php — должен показывать игру

---

## Создание бота в Telegram

### 1. Создайте бота
1. Откройте [@BotFather](https://t.me/BotFather)
2. Отправьте `/newbot`
3. Введите имя: `Pocket Squad Game`
4. Введите username: `pocket_squad_game_bot` (или другой свободный)

### 2. Привяжите Web App
1. В @BotFather отправьте `/newapp`
2. Выберите вашего бота
3. Введите название: `Play Game`
4. Введите описание: `Играй в Pocket Squad!`
5. Отправьте фото (640×360, необязательно)
6. **Введите URL:** `https://smar1kyand.temp.swtest.ru/telegram/index.php`
7. Введите short name: `game`

### 3. Готово!
- Откройте бота в Telegram
- Нажмите кнопку "Play Game" внизу экрана
- Игра откроется внутри Telegram

---

## Альтернатива: Menu Button

Можно сделать кнопку в левом нижнем углу:

1. В @BotFather отправьте `/mybots`
2. Выберите вашего бота
3. Bot Settings → Menu Button
4. Configure menu button
5. Введите URL: `https://smar1kyand.temp.swtest.ru/telegram/index.php`
6. Введите название: `🎮 Играть`

---

## Запуск локально (для тестирования)

```bash
cd pocket-squad
php -S localhost:3000 -t . telegram/index.php
```

Тестировать: http://localhost:3000/telegram/index.php

---

## Структура файлов на домене

```
smar1kyand.temp.swtest.ru/
├── telegram/
│   └── index.php           # Обёртка для Telegram ✅
├── dist/
│   ├── game.js             # Игра ❌ нужно загрузить
│   ├── index.html
│   └── text-shaper.wasm
└── telegram/README.md
```

---

## Управление игрой

- **Мобильное управление:** перетаскивание пальцем
- **Автоматическая стрельба:** боты стреляют сами
- **Пауза:** кнопка в правом верхнем углу
- **Звук:** кнопка в меню паузы

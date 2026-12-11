# INTER-KNOT — ZZZ Agent Guesser

## Запуск
Розпакувати ZIP, відкрити папку `zzz.project` у VS Code, натиснути Go Live (Live Server). Альтернатива: `python -m http.server 8000` у папці проєкту та відкрити http://localhost:8000. ES modules потребують HTTP-сервера, не file://.

## Структура
- `index.html`, `css/style.css` — розмітка та стиль.
- `js/main.js` — стан гри, запуск та події.
- `js/game/rules.js` — правила, очки, пошук.
- `js/services/api.js` — публічні JSON-каталоги Enka.Network для ZZZ, кеш та зображення.
- `js/data/agents.js` — локальний список випущених агентів та підказки.
- `js/ui/ui.js`, `js/ui/icons.js`, `js/ui/music.js` — відображення, іконки та музичний плеєр.
- `tests/game.test.mjs` — тести без сторонніх пакетів: `node tests/game.test.mjs` (Node 22+).

## Дані та обмеження
- 64 агенти станом на 11.12.2026, версія 3.4. Кафка не включена: реліз 01.01.2027.
- API: https://github.com/EnkaNetwork/API-docs/tree/master/store/zzz — avatars.json, locs.json, weapons.json. Імена зіставляються з локальним каталогом. Зображення беруться з CDN Enka, потім Wiki. Якщо обидва джерела недоступні, показується повідомлення; портрети не включені до архіву. Іконки атрибутів і класів беруться з локальних файлів або Wiki; SVG є запасним варіантом.
- Джерела: https://timesaver.gg/blog/zzz-characters-list ; https://senseos.gg/wiki/zenless-zone-zero/agents/ ; https://zenlesscodes.com/whats-new/ ; https://zenless.hoyoverse.com/en-us/news/167400?catchSpider=1 .


// Собирает статическую версию витрины для GitHub Pages (Telegram).
// Отличия от сборки для Apps Script: серверных шаблонов нет, поэтому
// подставляем значения сами: склад по умолчанию — Балашиха, а данные
// приходят JSONP-запросами к скрипту Apps Script (?api=…).
import fs from 'node:fs';

const DIR = 'Сапсапыч/Приложение и база данных/приложение Google Script';
const V2 = `${DIR}/v2`;
const OUT = 'Сапсапыч/Приложение и база данных/приложение Telegramm/dist';
const FIRST = `${DIR}/templates/Первый/Index.html`;

// Адрес скрипта, который отдаёт данные (?api=products, ?api=images)
const API_URL = 'https://script.google.com/macros/s/AKfycbyEOnX6teO0pN5tFeYYrJVYWC5YfQT_9b9zUGJsgjShze-M9akoXAy9dS4Q2JHrkFSP/exec';

const DEFAULT_WAREHOUSE = 'bl';
const WAREHOUSES = [
  { key: 'bl', title: 'Балашиха' },
  { key: 'vl', title: 'Владивосток' },
  { key: 'kt', title: 'Москва(Котельники)' },
];
const CATEGORIES = ['Сапборды', 'Катамараны', 'Каяки', 'Аксессуары', 'Автономные отопители'];

fs.mkdirSync(OUT, { recursive: true });

let head = fs.readFileSync(`${V2}/head.html`, 'utf8');
let body = fs.readFileSync(`${V2}/body.html`, 'utf8');
const script = fs.readFileSync(`${V2}/script.js`, 'utf8');

// Логотип берём из сохранённого шаблона «Первый», как и основная сборка
const first = fs.readFileSync(FIRST, 'utf8');
const logo = first.match(/id="brandLogo" src="([^"]+)"/);
if (!logo) throw new Error('в шаблоне «Первый» не найден логотип #brandLogo');
body = body.replace('data:image/png;base64,iVBORw0KGgo=', logo[1]);

// --- разворачиваем серверные шаблоны ---

// Вкладки складов: ссылки ?w=… работают и в статике (склад читает клиент)
const warehouseLinks = WAREHOUSES.map((item) => {
  const active = item.key === DEFAULT_WAREHOUSE ? ' is-active' : '';
  const href = item.key === DEFAULT_WAREHOUSE ? './' : `?w=${item.key}`;
  return `            <a class="wh${active}" data-wh="${item.key}" href="${href}">
              <span class="wh__city">${item.title}</span>
              <span class="wh__kind">склад</span>
            </a>`;
}).join('\n');

body = body.replace(
  /[ \t]*<\? for \(var wi[\s\S]*?<\? \} \?>/,
  warehouseLinks
);

// Чипы категорий: стартовый список для Балашихи, дальше клиент пересоберёт сам
const chips = CATEGORIES.map(
  (name) => `          <button class="chip" type="button" data-cat="${name}">${name}</button>`
).join('\n');

body = body.replace(
  /[ \t]*<\? for \(var ci[\s\S]*?<\? \} \?>/,
  chips
);

// Простые вставки
const replacements = {
  '<?= warehouse ?>': DEFAULT_WAREHOUSE,
  '<?= warehouseTitle ?>': 'Балашиха',
  '<?= baseUrl ?>': '',            // в статике адрес страницы берётся из location
  '<?= apiUrl ?>': API_URL,        // данные — из скрипта Apps Script
};

const applyAll = (text) => Object.keys(replacements).reduce(
  (acc, key) => acc.split(key).join(replacements[key]),
  text
);

head = applyAll(head);
body = applyAll(body);
const scriptFinal = applyAll(script);

const html = `${head}${body}\n  <script>\n${scriptFinal}\n  </script>\n</body>\n</html>\n`;
fs.writeFileSync(`${OUT}/index.html`, html, 'utf8');

// GitHub Pages не должен прогонять файлы через Jekyll
fs.writeFileSync(`${OUT}/.nojekyll`, '', 'utf8');

const rest = html.match(/<\?[^?]*\?>/g);
console.log(`собрано: ${OUT}/index.html`);
console.log(`  символов: ${html.length}`);
console.log(`  неразвёрнутых шаблонов: ${rest ? rest.length : 0}`);
console.log(`  адрес данных: ${API_URL}`);

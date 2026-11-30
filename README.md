# САПСАПЫЧ — витрина для Telegram (GitHub Pages)

Статическая версия каталога для мини-приложения Telegram.
Страница отдаётся напрямую (без обёртки Apps Script), поэтому работают
ссылки `?startapp=`, тёмная тема и кнопка «Назад», а плашки Google нет.

**Данные берутся из того же Google Apps Script** по JSONP:
`…/exec?api=products&w=vl` и `…/exec?api=images&w=vl&keys=…`.

## Публикация

Файлы `index.html` и `.nojekyll` лежат в корне ветки `main`, GitHub Pages
настроен на `main` / `/ (root)`. Адрес страницы:
`https://<логин>.github.io/sapsapych-catalog-telegram/`

## Обновление

```
node build-static.mjs     # пересобрать index.html из v2/
```
Затем загрузить новый `index.html` в репозиторий (коммит — новая версия).

## Особенности статической версии

- склад по умолчанию — Балашиха, переключается клиентом по `?w=vl`;
- `startapp` читается из `#tgWebAppData`, `tgWebAppStartParam`, `?startapp=` и `#startapp=`;
- «Поделиться» внутри Telegram отдаёт ссылку мини-приложения.

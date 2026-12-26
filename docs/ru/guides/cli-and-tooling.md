# CLI и отладка (`zenith-sdk`)

Утилита `zenith-sdk` входит в состав `@zenith-anime/sdk` и закрывает полный цикл разработки: создание шаблона, dev-сборку, живой запуск операций в терминале, упаковку `.zpk`, валидацию и генерацию `index.json`.

## `zenith-sdk init`

Создает структуру нового провайдера: `manifest.json`, канонический `settings.json`, `package.json`, `tsconfig.json`, `src/index.ts` и тест на `@zenith-anime/sdk/testing`:

```bash
npx zenith-sdk init ./my-provider \
  --id my_provider \
  --name "My Provider" \
  --capabilities CATALOG,MEDIA_SOURCE
```

Флаг `--force` разрешает перезаписать существующий `manifest.json`.

## `zenith-sdk build`

Собирает `src/index.ts` в `dist/index.js` (формат ES2020 IIFE для QuickJS):

```bash
# Продакшен-сборка с минификацией
npx zenith-sdk build

# Dev-сборка: без минификации и с inline sourcemap для читаемых стектрейсов
npx zenith-sdk build --dev

# Сборка с inline sourcemap
npx zenith-sdk build --sourcemap

# Сборка монорепозитория с подстановкой переменных окружения
npx zenith-sdk build --providers-dir providers --define-env __API_TOKEN__=API_TOKEN
```

## `zenith-sdk run`

Запускает операцию провайдера на живом сайте прямо из терминала внутри изолированного Node `vm`. Команда проверяет белый список `manifest.hosts` и подгружает значения по умолчанию из `settings.json`.

Если `dist/index.js` еще не собран (или передан `--rebuild`), выполняется автоматическая сборка в режиме `--dev`:

```bash
npx zenith-sdk run test
npx zenith-sdk run probe
npx zenith-sdk run search --query "Frieren" --page 1
npx zenith-sdk run filters
npx zenith-sdk run details --id "frieren-1"
npx zenith-sdk run home
npx zenith-sdk run sources --id "frieren-1"
npx zenith-sdk run resolve --url "https://api.example.com/ep/1"
npx zenith-sdk run torrents --query "Frieren"
npx zenith-sdk run subtitles --query "Frieren"
```

Переопределение настроек и передача произвольного JSON-запроса:

```bash
npx zenith-sdk run search --query "Frieren" --setting mirror=https://backup.example.com --setting api_token=secret
npx zenith-sdk run custom --payload '{"kind":"CatalogContentPolicy"}'
```

## `zenith-sdk package`

Проверяет `manifest.json`, сливает `locales/*.json` в `manifest.i18n`, включает `settings.json`, иконку и `assets/*.{svg,png}`, проверяет лимиты архива и создает `<id>.zpk`:

```bash
npx zenith-sdk package --out dist
npx zenith-sdk package --providers-dir providers --out build/distributions
```

## `zenith-sdk verify`

Проверяет один `.zpk` или каталог пакетов на лимиты конверта, отсутствие запрещенных бинарников и канонический формат `settings.json`:

```bash
npx zenith-sdk verify dist
npx zenith-sdk verify dist/my_provider.zpk
```

## `zenith-sdk index`

Генерирует каталог репозитория `index.json` (версия 2) с контрольными суммами SHA-256 и извлеченными иконками в `icons/`:

```bash
npx zenith-sdk index \
  --repo-dir build/distributions \
  --output build/distributions/index.json \
  --base-url https://example.github.io/my-providers \
  --artifact-base-url https://github.com/org/my-providers/releases/download/latest
```

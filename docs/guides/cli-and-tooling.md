# CLI & Live Debugging (`zenith-sdk`)

The `zenith-sdk` CLI ships with `@zenith-anime/sdk` and handles scaffolding, development builds, live terminal execution, `.zpk` packaging, verification, and repository index generation.

## `zenith-sdk init`

Scaffolds a new provider directory with `manifest.json`, canonical `settings.json`, `package.json`, `tsconfig.json`, `src/index.ts`, and a Vitest suite using `@zenith-anime/sdk/testing`:

```bash
npx zenith-sdk init ./my-provider \
  --id my_provider \
  --name "My Provider" \
  --capabilities CATALOG,MEDIA_SOURCE
```

Pass `--force` to overwrite an existing `manifest.json`.

## `zenith-sdk build`

Bundles `src/index.ts` into `dist/index.js` as a QuickJS-compatible ES2020 IIFE bundle:

```bash
# Production minified build
npx zenith-sdk build

# Development build: unminified with inline sourcemap for readable stack traces
npx zenith-sdk build --dev

# Production build with inline sourcemap
npx zenith-sdk build --sourcemap

# Build all providers in a monorepo and inject compile-time env constants
npx zenith-sdk build --providers-dir providers --define-env __API_TOKEN__=API_TOKEN
```

## `zenith-sdk run`

Executes a provider operation against live websites directly from the terminal inside an isolated Node `vm` sandbox. It enforces `manifest.hosts` allowlists and loads defaults from `settings.json`.

If `dist/index.js` is missing (or `--rebuild` is passed), `run` builds in `--dev` mode automatically:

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

Override settings or pass raw dispatch payloads:

```bash
npx zenith-sdk run search --query "Frieren" --setting mirror=https://backup.example.com --setting api_token=secret
npx zenith-sdk run custom --payload '{"kind":"CatalogContentPolicy"}'
```

## `zenith-sdk package`

Validates `manifest.json`, merges `locales/*.json` into `manifest.i18n`, includes `settings.json`, icon, and `assets/*.{svg,png}`, checks envelope limits, and outputs `<id>.zpk`:

```bash
npx zenith-sdk package --out dist
npx zenith-sdk package --providers-dir providers --out build/distributions
```

## `zenith-sdk verify`

Verifies a single `.zpk` file or directory of packages against envelope limits, forbidden binary checks, and canonical `settings.json` rules:

```bash
npx zenith-sdk verify dist
npx zenith-sdk verify dist/my_provider.zpk
```

## `zenith-sdk index`

Generates a version 2 repository catalog `index.json` with SHA-256 checksums and extracted provider icons under `icons/`:

```bash
npx zenith-sdk index \
  --repo-dir build/distributions \
  --output build/distributions/index.json \
  --base-url https://example.github.io/my-providers \
  --artifact-base-url https://github.com/org/my-providers/releases/download/latest
```

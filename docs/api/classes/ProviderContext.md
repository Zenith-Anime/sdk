[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / ProviderContext

# Class: ProviderContext

Defined in: [broker.ts:459](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L459)

Host-mediated provider execution context passed to all [ProviderDefinition](../interfaces/ProviderDefinition.md) methods.

Encapsulates outbound HTTP communication, settings persistence, mirror resolution,
and structured logging. All external calls are mediated by Zenith host Ktor client
ensuring strict domain allowlist adherence and safe memory quotas.

## Example

```ts
const mirror = await context.getSetting("mirror");
const response = await context.fetch(`${mirror}/search?q=${encodeURIComponent(query)}`);
const html = await response.text();
```

## Extended by

- [`TestProviderContext`](TestProviderContext.md)

## Constructors

### Constructor

> **new ProviderContext**(`providerId?`, `settingsSnapshot?`): `ProviderContext`

Defined in: [broker.ts:510](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L510)

Constructs a new ProviderContext.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `providerId?` | `string` | `"provider"` | Unique ID of the provider plugin. |
| `settingsSnapshot?` | `Record`\<`string`, `string`\> | `{}` | In-memory dictionary of current settings (primarily for unit tests). |

#### Returns

`ProviderContext`

## Properties

| Property | Modifier | Type | Default value | Description | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| <a id="cache"></a> `cache` | `readonly` | [`CacheStorage`](../interfaces/CacheStorage.md) | `...` | Isolated TTL-bounded cache. | [broker.ts:473](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L473) |
| <a id="logger"></a> `logger` | `readonly` | [`ProviderLogger`](../interfaces/ProviderLogger.md) | `undefined` | Structured logger writing into Zenith's Kermit logging engine. | [broker.ts:463](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L463) |
| <a id="providerid"></a> `providerId` | `readonly` | `string` | `"provider"` | Unique ID of the provider plugin. | [broker.ts:511](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L511) |
| <a id="storage"></a> `storage` | `readonly` | [`KeyValueStorage`](../interfaces/KeyValueStorage.md) | `...` | Isolated persistent key-value storage. | [broker.ts:468](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L468) |

## Accessors

### locale

#### Get Signature

> **get** **locale**(): `string`

Defined in: [broker.ts:478](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L478)

Active UI locale string (e.g. "ru", "en").

##### Returns

`string`

## Methods

### fetch()

> **fetch**(`url`, `init?`): `Promise`\<[`FetchResponse`](../interfaces/FetchResponse.md)\>

Defined in: [broker.ts:539](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L539)

Performs an HTTP request mediated by the Zenith host Ktor broker.

Security & Quota Guarantees:
- Destination URL and all redirect targets MUST match the `hosts` allowlist declared in `manifest.json`.
- Maximum response size is capped at 8 MiB per request.
- Cookie jars and User-Agent headers are managed securely by the host.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `url` | `string` | Fully qualified HTTP/HTTPS URL. |
| `init?` | [`FetchInit`](../interfaces/FetchInit.md) | Optional request parameters (headers, body, method, timeout). |

#### Returns

`Promise`\<[`FetchResponse`](../interfaces/FetchResponse.md)\>

Brokered HTTP response with `.text()` and `.json()` decoders.

#### Example

```ts
const res = await context.fetch("https://api.example.com/items", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ page: 1 })
});
const json = await res.json();
```

***

### fetchGraphQL()

> **fetchGraphQL**\<`T`\>(`url`, `query`, `variables?`, `init?`): `Promise`\<`T`\>

Defined in: [broker.ts:705](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L705)

Executes a GraphQL POST query, throwing on non-2xx HTTP statuses or GraphQL errors.

#### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-t"></a> `T` | `unknown` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `url` | `string` |
| `query` | `string` |
| `variables?` | `Record`\<`string`, `unknown`\> |
| `init?` | `Omit`\<[`FetchInit`](../interfaces/FetchInit.md), `"body"` \| `"json"` \| `"method"`\> |

#### Returns

`Promise`\<`T`\>

***

### fetchJson()

> **fetchJson**\<`T`\>(`url`, `init?`): `Promise`\<`T`\>

Defined in: [broker.ts:694](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L694)

Fetches a URL and parses the JSON response, throwing on non-2xx HTTP statuses.

#### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-t-1"></a> `T` | `unknown` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `url` | `string` |
| `init?` | [`FetchInit`](../interfaces/FetchInit.md) |

#### Returns

`Promise`\<`T`\>

***

### fetchText()

> **fetchText**(`url`, `init?`): `Promise`\<`string`\>

Defined in: [broker.ts:683](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L683)

Fetches a URL and returns the response body as text, throwing on non-2xx HTTP statuses.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `url` | `string` |
| `init?` | [`FetchInit`](../interfaces/FetchInit.md) |

#### Returns

`Promise`\<`string`\>

***

### getBooleanSetting()

> **getBooleanSetting**(`key`, `fallback?`): `Promise`\<`boolean`\>

Defined in: [broker.ts:764](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L764)

Retrieves a boolean setting value (`"true"`/`"1"` -> `true`, `"false"`/`"0"` -> `false`).

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `key` | `string` | `undefined` |
| `fallback?` | `boolean` | `false` |

#### Returns

`Promise`\<`boolean`\>

***

### getMirror()

> **getMirror**(`fallback?`): `Promise`\<`string`\>

Defined in: [broker.ts:806](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L806)

Resolves the active provider mirror URL chosen by user preference.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `fallback?` | `string` | `""` | Default URL returned when no mirror setting is configured. |

#### Returns

`Promise`\<`string`\>

***

### getNumberSetting()

> **getNumberSetting**(`key`, `fallback`): `Promise`\<`number`\>

Defined in: [broker.ts:774](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L774)

Retrieves a finite numeric setting value, returning `fallback` when unset or invalid.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |
| `fallback` | `number` |

#### Returns

`Promise`\<`number`\>

***

### getSetting()

#### Call Signature

> **getSetting**(`key`): `Promise`\<`string` \| `undefined`\>

Defined in: [broker.ts:745](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L745)

Retrieves a setting value scoped to this provider.

Reads from Zenith's encrypted secure preference store.

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `string` | The setting key defined in `settings.json` or `manifest.json`. |

##### Returns

`Promise`\<`string` \| `undefined`\>

The configured string value, or `undefined` if unset.

##### Example

```ts
const apiKey = await context.getSetting("api_key");
```

#### Call Signature

> **getSetting**(`key`, `fallback`): `Promise`\<`string`\>

Defined in: [broker.ts:746](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L746)

Retrieves a setting value scoped to this provider.

Reads from Zenith's encrypted secure preference store.

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `string` | The setting key defined in `settings.json` or `manifest.json`. |
| `fallback` | `string` | - |

##### Returns

`Promise`\<`string`\>

The configured string value, or `undefined` if unset.

##### Example

```ts
const apiKey = await context.getSetting("api_key");
```

***

### resolveStream()

> **resolveStream**(`extractorName`, `url`): `Promise`\<[`ProviderMediaStream`](../interfaces/ProviderMediaStream.md)[]\>

Defined in: [broker.ts:831](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L831)

Mediates stream extraction through host-registered StreamExtractors.

Allows a provider to delegate video stream extraction to built-in or plugin extractors.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `extractorName` | `string` | The extractor identifier (e.g. `"sibnet"`, `"kodik"`). |
| `url` | `string` | The embed URL to resolve. |

#### Returns

`Promise`\<[`ProviderMediaStream`](../interfaces/ProviderMediaStream.md)[]\>

Array of resolved playable media streams.

#### Example

```ts
const streams = await context.resolveStream("sibnet", embedUrl);
```

***

### setSetting()

> **setSetting**(`key`, `value`): `Promise`\<`void`\>

Defined in: [broker.ts:794](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L794)

Persists a setting value scoped to this provider.

Writes into Zenith's persistent preference store.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `string` | The setting key to persist. |
| `value` | `string` | The value to save. |

#### Returns

`Promise`\<`void`\>

#### Example

```ts
await context.setSetting("token", sessionToken);
```

***

### t()

> **t**(`key`, `fallback?`, `params?`): `string`

Defined in: [broker.ts:488](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L488)

Translates a string key using host dictionary or fallback with parameter interpolation.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |
| `fallback?` | `string` |
| `params?` | `Record`\<`string`, `string` \| `number`\> |

#### Returns

`string`

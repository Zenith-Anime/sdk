[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / PluginManifest

# Interface: PluginManifest

Defined in: [models.ts:1196](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1196)

Zenith Provider Manifest (`manifest.json`) metadata specification.

Every `.zpk` package must contain a root `manifest.json` conforming to this schema.

## Example

```json
{
  "id": "anime_sample",
  "name": "Sample Anime Provider",
  "version": "1.0.0",
  "sdkVersion": "0.1.0",
  "packageFormat": "zpk",
  "moduleApiVersion": "1.0.0",
  "entrypoint": "index.js",
  "author": "Zenith Author",
  "description": "Fast anime catalog and stream provider",
  "capabilities": ["CATALOG", "MEDIA_SOURCE"],
  "hosts": ["api.example.com", "*.cdn.example.com"]
}
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="author"></a> `author?` | `string` | Name or handle of the author/maintainer. | [models.ts:1240](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1240) |
| <a id="badges"></a> `badges?` | [`ProviderBadge`](../type-aliases/ProviderBadge.md)[] | Visual badges rendered in the Provider Store. | [models.ts:1291](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1291) |
| <a id="capabilities"></a> `capabilities` | [`ProviderCapability`](../type-aliases/ProviderCapability.md)[] | List of capabilities implemented by this provider plugin. | [models.ts:1255](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1255) |
| <a id="changelog"></a> `changelog?` | `Record`\<`string`, `string`\> | Versioned changelog mapping semantic version to release notes. | [models.ts:1311](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1311) |
| <a id="cons"></a> `cons?` | `string`[] | Known limitations/cons shown in the Provider Store details card. | [models.ts:1281](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1281) |
| <a id="contenttypes"></a> `contentTypes?` | [`ContentType`](../type-aliases/ContentType.md)[] | Primary content types served by this provider. | [models.ts:1296](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1296) |
| <a id="description"></a> `description?` | `string` | Short description of provider content and features. | [models.ts:1235](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1235) |
| <a id="entry"></a> `entry?` | [`PluginArtifactEntry`](PluginArtifactEntry.md) | Optional platform entrypoint mappings. | [models.ts:1266](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1266) |
| <a id="entrypoint"></a> `entrypoint?` | `string` | Relative filename of the bundled JavaScript entrypoint inside the archive (defaults to `"index.js"`). | [models.ts:1230](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1230) |
| <a id="highlights"></a> `highlights?` | `string`[] | Structured killer features / highlights ("Фишки"). | [models.ts:1286](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1286) |
| <a id="homepage"></a> `homepage?` | `string` | URL to source repository or documentation website. | [models.ts:1245](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1245) |
| <a id="hosts"></a> `hosts?` | `string`[] | Host allowlist for network requests. Zenith Host Broker blocks requests to domains not matching this list. Supports wildcards (e.g. `"*.example.com"`). | [models.ts:1261](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1261) |
| <a id="i18n"></a> `i18n?` | `Record`\<`string`, [`ProviderLocaleBundle`](ProviderLocaleBundle.md)\> | Bundled localized metadata dictionaries keyed by language code. | [models.ts:1316](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1316) |
| <a id="icon"></a> `icon?` | `string` | Filename of the square 512x512 PNG icon inside the archive (e.g. `"icon.png"`). | [models.ts:1250](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1250) |
| <a id="id"></a> `id` | `string` | Unique alphanumeric identifier (1-128 chars, may include `.` `_` `-`). | [models.ts:1200](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1200) |
| <a id="importextensions"></a> `importExtensions?` | `string`[] | File extensions handled by an `"IMPORT"` provider (e.g. `["csv", "json"]`). | [models.ts:1341](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1341) |
| <a id="isnsfw"></a> `isNsfw?` | `boolean` | Indicates if the provider serves adult / NSFW content. | [models.ts:1306](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1306) |
| <a id="mirrors"></a> `mirrors?` | `object`[] | Predefined mirror servers. | [models.ts:1331](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1331) |
| <a id="moduleapiversion"></a> `moduleApiVersion?` | `string` | Runtime module API version (e.g. `"1.0.0"`). | [models.ts:1225](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1225) |
| <a id="name"></a> `name` | `string` | Human-readable display name. | [models.ts:1205](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1205) |
| <a id="packageformat"></a> `packageFormat?` | `string` | Package envelope format identifier: `"zpk"`. | [models.ts:1220](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1220) |
| <a id="pros"></a> `pros?` | `string`[] | Highlighted advantages/pros shown in the Provider Store details card. | [models.ts:1276](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1276) |
| <a id="ratelimit"></a> `rateLimit?` | [`ProviderRateLimitSpec`](ProviderRateLimitSpec.md) | Manifest rate limit specification enforced by host broker. | [models.ts:1321](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1321) |
| <a id="sdkversion"></a> `sdkVersion?` | `string` | Zenith SDK version the provider was built against (e.g. `"0.1.0"`). | [models.ts:1215](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1215) |
| <a id="settings"></a> `settings?` | `string` | Relative filename of the declarative `settings.json` file inside the archive. | [models.ts:1271](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1271) |
| <a id="settingsschema"></a> `settingsSchema?` | [`SettingItemSpec`](SettingItemSpec.md)[] | Inlined settings schema array. | [models.ts:1326](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1326) |
| <a id="streamextractors"></a> `streamExtractors?` | `string`[] | Stream extractor identifiers registered by a `"STREAM_EXTRACTOR"` provider. | [models.ts:1346](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1346) |
| <a id="supportedmodes"></a> `supportedModes?` | `string`[] | Supported operational modes (e.g. `["API", "SCRAPING"]`). | [models.ts:1336](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1336) |
| <a id="targetlanguages"></a> `targetLanguages?` | `string`[] | Target audio or subtitle languages (e.g. `["ru", "ja", "en"]`). | [models.ts:1301](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1301) |
| <a id="version"></a> `version` | `string` | Semantic version string (e.g. `"1.0.0"`). | [models.ts:1210](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1210) |

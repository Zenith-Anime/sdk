[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / ProviderEpisode

# Interface: ProviderEpisode

Defined in: [models.ts:472](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L472)

Individual episode descriptor within a video or audio source.

## Example

```ts
const episode: ProviderEpisode = {
  number: 1,
  url: "https://example.com/watch/frieren-ep1",
  quality: { "1080p": "https://cdn.example.com/1080.m3u8" },
  providerId: "my_provider"
};
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="airdate"></a> `airDate?` | `string` \| `null` | Air date string (e.g. "2023-10-06"). | [models.ts:521](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L521) |
| <a id="description"></a> `description?` | `string` \| `null` | Synopsis or summary of this specific episode. | [models.ts:506](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L506) |
| <a id="displaynumber"></a> `displayNumber?` | `string` \| `null` | Display string for episode (e.g. "OVA 1", "12.5", "SP"). | [models.ts:496](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L496) |
| <a id="name"></a> `name?` | `string` \| `null` | Title of this specific episode. | [models.ts:501](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L501) |
| <a id="number"></a> `number` | `number` | Integer episode sequence number (1-indexed). Use `displayNumber` for specials like `"12.5"` or `"OVA 1"`. | [models.ts:476](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L476) |
| <a id="providerid"></a> `providerId?` | `string` \| `null` | Optional provider identifier that originated this episode. | [models.ts:491](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L491) |
| <a id="quality"></a> `quality?` | `Record`\<`string`, `string`\> \| `null` | Optional mapping of pre-resolved quality strings to stream URLs. | [models.ts:486](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L486) |
| <a id="season"></a> `season?` | `number` \| `null` | Season number for multi-season series, if known. | [models.ts:516](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L516) |
| <a id="thumbnailurl"></a> `thumbnailUrl?` | `string` \| `null` | Thumbnail or preview frame image URL for this episode. | [models.ts:511](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L511) |
| <a id="url"></a> `url` | `string` | Provider-specific URL, stream reference, or payload needed to resolve playback. | [models.ts:481](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L481) |

[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / CatalogMediaDetails

# Interface: CatalogMediaDetails

Defined in: [models.ts:351](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L351)

Detailed metadata of a media title displayed on the full details screen.

## Example

```ts
const details: CatalogMediaDetails = {
  mediaRef: { id: "frieren", title: "Frieren" },
  title: "Frieren: Beyond Journey's End",
  originalTitle: "Sousou no Frieren",
  description: "An elf mage embarks on a journey to understand humanity after defeating the Demon King.",
  posterUrl: "https://example.com/posters/frieren.jpg",
  bannerUrl: "https://example.com/banners/frieren.jpg",
  score: 9.14,
  year: 2023,
  episodesCount: 28,
  genres: ["Adventure", "Drama", "Fantasy"],
  studios: ["Madhouse"],
  status: "FINISHED"
};
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="bannerurl"></a> `bannerUrl?` | `string` \| `null` | Wide backdrop / hero banner image URL. | [models.ts:380](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L380) |
| <a id="description"></a> `description?` | `string` \| `null` | Full synopsis / plot description. | [models.ts:370](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L370) |
| <a id="episodescount"></a> `episodesCount?` | `number` \| `null` | Total number of episodes. | [models.ts:395](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L395) |
| <a id="genres"></a> `genres?` | `string`[] | List of genres associated with this title. | [models.ts:400](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L400) |
| <a id="mediaref"></a> `mediaRef` | [`MediaRef`](MediaRef.md) | Canonical media reference. | [models.ts:355](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L355) |
| <a id="originaltitle"></a> `originalTitle?` | `string` \| `null` | Original / Romaji title. | [models.ts:365](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L365) |
| <a id="posterurl"></a> `posterUrl?` | `string` \| `null` | High-resolution poster image URL. | [models.ts:375](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L375) |
| <a id="score"></a> `score?` | `number` \| `null` | Community score / rating (e.g. 8.95). | [models.ts:385](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L385) |
| <a id="status"></a> `status?` | `string` \| `null` | Broadcast status: `"AIRING"`, `"FINISHED"`, `"UPCOMING"`, or `"CANCELLED"`. | [models.ts:410](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L410) |
| <a id="studios"></a> `studios?` | `string`[] | Animation studios or production companies. | [models.ts:405](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L405) |
| <a id="title"></a> `title` | `string` | Primary title in user language. | [models.ts:360](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L360) |
| <a id="year"></a> `year?` | `number` \| `null` | Release year. | [models.ts:390](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L390) |

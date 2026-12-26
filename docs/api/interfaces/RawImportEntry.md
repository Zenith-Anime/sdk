[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / RawImportEntry

# Interface: RawImportEntry

Defined in: [models.ts:954](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L954)

Raw media entry extracted during watchlist or bookmark file import.

## Example

```ts
const entry: RawImportEntry = {
  title: "Death Note",
  originalTitle: "Desu Nōto",
  releaseYear: 2006,
  watchedEpisodes: 37,
  totalEpisodes: 37,
  targetStatus: "COMPLETED",
  rating: 9
};
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="originaltitle"></a> `originalTitle?` | `string` \| `null` | Original Japanese / native title. | [models.ts:963](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L963) |
| <a id="rating"></a> `rating?` | `number` \| `null` | User rating score (1-10). | [models.ts:988](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L988) |
| <a id="releaseyear"></a> `releaseYear?` | `number` \| `null` | Year of release. | [models.ts:968](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L968) |
| <a id="targetstatus"></a> `targetStatus?` | [`UserMediaStatus`](../type-aliases/UserMediaStatus.md) | Watch status to assign in Zenith bookmarks (`"WATCHING"`, `"COMPLETED"`, etc.). | [models.ts:983](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L983) |
| <a id="title"></a> `title` | `string` | Primary title of the media. | [models.ts:958](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L958) |
| <a id="totalepisodes"></a> `totalEpisodes?` | `number` \| `null` | Total episodes in the series. | [models.ts:978](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L978) |
| <a id="watchedepisodes"></a> `watchedEpisodes?` | `number` | Number of episodes the user has watched. | [models.ts:973](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L973) |

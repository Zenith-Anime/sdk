[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / CatalogSearchResult

# Interface: CatalogSearchResult

Defined in: [models.ts:424](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L424)

Paginated response returned by catalog search queries.

## Example

```ts
const result: CatalogSearchResult = {
  items: [mediaItem1, mediaItem2],
  hasNextPage: true
};
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="hasnextpage"></a> `hasNextPage` | `boolean` | Indicates whether subsequent pages of results exist. | [models.ts:433](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L433) |
| <a id="items"></a> `items` | [`CatalogMediaItem`](CatalogMediaItem.md)[] | List of media items found on the current page. | [models.ts:428](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L428) |

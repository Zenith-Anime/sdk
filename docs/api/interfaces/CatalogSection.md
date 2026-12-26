[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / CatalogSection

# Interface: CatalogSection

Defined in: [models.ts:447](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L447)

Curated section / carousel rendered on the Zenith home screen.

## Example

```ts
const section: CatalogSection = {
  title: "Popular This Season",
  items: [item1, item2, item3]
};
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="items"></a> `items` | [`CatalogMediaItem`](CatalogMediaItem.md)[] | Media items displayed horizontally in this carousel. | [models.ts:456](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L456) |
| <a id="title"></a> `title` | `string` | Localized title of the section header (e.g. "Trending Now"). | [models.ts:451](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L451) |

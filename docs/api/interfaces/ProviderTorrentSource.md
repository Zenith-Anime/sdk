[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / ProviderTorrentSource

# Interface: ProviderTorrentSource

Defined in: [models.ts:691](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L691)

BitTorrent release metadata for direct peer-to-peer torrent streaming via `jlibtorrent`.

## Example

```ts
const torrent: ProviderTorrentSource = {
  title: "[Erai-raws] Sousou no Frieren - 01 [1080p][HEVC]",
  infoHash: "4b98c36671c6bc1b8a5b28d7a31b4021be07ef02",
  magnetUri: "magnet:?xt=urn:btih:4b98c366...",
  size: 1450000000,
  seeders: 124,
  leechers: 12,
  quality: "1080p",
  trackerName: "Nyaa"
};
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="infohash"></a> `infoHash?` | `string` \| `null` | SHA-1 hex-encoded info-hash (40 characters). | [models.ts:700](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L700) |
| <a id="leechers"></a> `leechers?` | `number` | Number of active leechers currently downloading the release. | [models.ts:720](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L720) |
| <a id="magneturi"></a> `magnetUri?` | `string` \| `null` | Full `magnet:` URI including tracker parameters. | [models.ts:705](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L705) |
| <a id="quality"></a> `quality?` | `string` | Video quality string (e.g. `"1080p"`, `"720p"`). | [models.ts:725](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L725) |
| <a id="seeders"></a> `seeders?` | `number` | Number of active seeders currently sharing the release. | [models.ts:715](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L715) |
| <a id="size"></a> `size?` | `number` | Total size of the torrent release in bytes. | [models.ts:710](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L710) |
| <a id="title"></a> `title` | `string` | Release title or filename. | [models.ts:695](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L695) |
| <a id="torrentbase64"></a> `torrentBase64?` | `string` \| `null` | Optional Base64-encoded `.torrent` file bytes for private trackers where `magnet:` cannot find peers. | [models.ts:745](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L745) |
| <a id="trackername"></a> `trackerName?` | `string` | Name of the tracker (e.g. `"Nyaa"`, `"RuTracker"`). | [models.ts:730](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L730) |
| <a id="translationname"></a> `translationName?` | `string` | Release group or translation team. | [models.ts:735](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L735) |
| <a id="translationtype"></a> `translationType?` | [`ProviderTranslationType`](../type-aliases/ProviderTranslationType.md) | Translation type (`"DUB"`, `"VO"`, or `"SUB"`). | [models.ts:740](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L740) |

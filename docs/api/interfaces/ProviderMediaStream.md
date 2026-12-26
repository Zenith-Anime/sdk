[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / ProviderMediaStream

# Interface: ProviderMediaStream

Defined in: [models.ts:627](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L627)

Embedded or sidecar subtitle tracks associated with this stream.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="audiocodec"></a> `audioCodec?` | `string` \| `null` | Audio codec string (e.g. "aac", "opus", "flac"). | [models.ts:661](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L661) |
| <a id="format"></a> `format?` | `string` \| `null` | Container format descriptor (e.g. "hls", "mp4", "dash"). | [models.ts:651](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L651) |
| <a id="headers"></a> `headers?` | `Record`\<`string`, `string`\> | Custom HTTP headers passed directly to MPV (e.g. `Referer`, `Cookie`, `User-Agent`). | [models.ts:641](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L641) |
| <a id="ishls"></a> `isHls?` | `boolean` | `true` if the stream is an HLS (HTTP Live Streaming) adaptive playlist. | [models.ts:646](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L646) |
| <a id="quality"></a> `quality?` | `string` \| `null` | Human-readable resolution or quality label (e.g. `"1080p"`, `"720p"`, `"4K"`, `"Auto"`). | [models.ts:636](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L636) |
| <a id="session"></a> `session?` | [`StreamSessionConfig`](StreamSessionConfig.md) \| `null` | Optional host-managed playback session (WebSocket token rotation / local loopback HLS proxy). | [models.ts:671](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L671) |
| <a id="subtitles"></a> `subtitles?` | [`ProviderSubtitle`](ProviderSubtitle.md)[] | Embedded or sidecar subtitle tracks associated with this stream. | [models.ts:666](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L666) |
| <a id="url"></a> `url` | `string` | Direct media URL (e.g. HLS `.m3u8`, MP4, or DASH manifest). | [models.ts:631](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L631) |
| <a id="videocodec"></a> `videoCodec?` | `string` \| `null` | Video codec string (e.g. "hevc", "avc1", "av1", "vp9"). | [models.ts:656](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L656) |

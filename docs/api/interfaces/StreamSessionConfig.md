[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / StreamSessionConfig

# Interface: StreamSessionConfig

Defined in: [models.ts:605](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L605)

Optional declarative playback session managed by the Zenith host runtime.

Enables stateless QuickJS plugins to describe streams that require a host-managed
WebSocket keepalive/token-rotation channel and/or a local loopback HLS proxy for
per-segment dynamic HTTP headers, without keeping long-lived JS loops in QuickJS.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="inlinemanifest"></a> `inlineManifest?` | `string` \| `null` | Optional synthetic HLS `.m3u8` manifest served directly by the loopback proxy. | [models.ts:621](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L621) |
| <a id="uselocalproxy"></a> `useLocalProxy?` | `boolean` | When `true` (or when `wsUrl` is set), host routes manifest & segments through its loopback proxy. | [models.ts:619](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L619) |
| <a id="wsheaders"></a> `wsHeaders?` | `Record`\<`string`, `string`\> | Optional HTTP headers sent during the WebSocket upgrade handshake. | [models.ts:609](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L609) |
| <a id="wsheaderupdates"></a> `wsHeaderUpdates?` | [`StreamHeaderUpdateRule`](StreamHeaderUpdateRule.md)[] | Rules mapping incoming WebSocket JSON fields to live HTTP headers. | [models.ts:617](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L617) |
| <a id="wsheartbeatms"></a> `wsHeartbeatMs?` | `number` \| `null` | Optional periodic heartbeat interval in milliseconds (host clamps to >= 1000ms). | [models.ts:613](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L613) |
| <a id="wsheartbeattemplate"></a> `wsHeartbeatTemplate?` | `string` \| `null` | Optional heartbeat text template; supports the `{{bytesLoaded}}` placeholder. | [models.ts:615](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L615) |
| <a id="wsinitmessages"></a> `wsInitMessages?` | `string`[] | Optional initial text frames sent right after the WebSocket connects. | [models.ts:611](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L611) |
| <a id="wsurl"></a> `wsUrl?` | `string` \| `null` | Optional `ws://` or `wss://` endpoint for session keepalive or dynamic header updates. | [models.ts:607](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L607) |

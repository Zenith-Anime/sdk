[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / StreamHeaderUpdateRule

# Interface: StreamHeaderUpdateRule

Defined in: [models.ts:589](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L589)

Rule mapping a JSON field inside an incoming WebSocket text frame to a dynamic HTTP header
applied on every proxied manifest/segment request during playback.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="headername"></a> `headerName` | `string` | HTTP header name updated dynamically on proxied media requests (e.g. `"Authorization"`). | [models.ts:593](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L593) |
| <a id="headerprefix"></a> `headerPrefix?` | `string` \| `null` | Optional prefix prepended to the extracted string value (e.g. `"Bearer "`). | [models.ts:595](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L595) |
| <a id="jsonpath"></a> `jsonPath` | `string` | Dot-separated JSON path in incoming WebSocket frames (e.g. `"token"` or `"data.sessionHash"`). | [models.ts:591](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L591) |

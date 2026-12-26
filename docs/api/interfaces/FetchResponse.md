[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / FetchResponse

# Interface: FetchResponse

Defined in: [broker.ts:207](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L207)

Brokered HTTP response returned by `context.fetch()`.

Implements a subset of the standard Fetch API Response object.

## Example

```ts
const response = await context.fetch("https://api.example.com/items");
if (response.ok) {
  const data = await response.json<{ results: any[] }>();
  console.log(data.results.length);
}
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="headers"></a> `headers` | [`FetchHeaders`](../classes/FetchHeaders.md) | Response headers collection. | [broker.ts:226](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L226) |
| <a id="ok"></a> `ok` | `boolean` | Boolean indicating whether the request succeeded with a 2xx status code. | [broker.ts:221](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L221) |
| <a id="status"></a> `status` | `number` | HTTP status code (e.g. 200, 404, 500). | [broker.ts:211](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L211) |
| <a id="statustext"></a> `statusText` | `string` | HTTP status message (e.g. "OK", "Not Found"). | [broker.ts:216](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L216) |

## Methods

### arrayBuffer()

> **arrayBuffer**(): `Promise`\<`ArrayBuffer`\>

Defined in: [broker.ts:253](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L253)

Returns the response body as an `ArrayBuffer`.

#### Returns

`Promise`\<`ArrayBuffer`\>

***

### bytes()

> **bytes**(): `Promise`\<`Uint8Array`\<`ArrayBufferLike`\>\>

Defined in: [broker.ts:248](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L248)

Returns the response body as raw bytes.

#### Returns

`Promise`\<`Uint8Array`\<`ArrayBufferLike`\>\>

***

### bytesBase64()

> **bytesBase64**(): `Promise`\<`string`\>

Defined in: [broker.ts:243](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L243)

Returns the response body encoded as Base64.

#### Returns

`Promise`\<`string`\>

***

### json()

> **json**\<`T`\>(): `Promise`\<`T`\>

Defined in: [broker.ts:238](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L238)

Reads and parses the response body as JSON.

#### Type Parameters

| Type Parameter | Default type | Description |
| ------ | ------ | ------ |
| <a id="type-parameter-t"></a> `T` | `any` | Target object type. |

#### Returns

`Promise`\<`T`\>

***

### text()

> **text**(): `Promise`\<`string`\>

Defined in: [broker.ts:231](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L231)

Reads and decodes the response body as a UTF-8 text string.

#### Returns

`Promise`\<`string`\>

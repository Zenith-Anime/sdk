[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / FetchInit

# Interface: FetchInit

Defined in: [broker.ts:16](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L16)

Options for configuring host-mediated HTTP fetch requests.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="body"></a> `body?` | `string` | Request body string for POST/PUT requests (e.g. JSON string or form data). | [broker.ts:30](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L30) |
| <a id="bodybase64"></a> `bodyBase64?` | `string` | Base64-encoded binary request body for POST/PUT requests (e.g. protobuf or multipart bytes). | [broker.ts:35](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L35) |
| <a id="bytes"></a> `bytes?` | `Uint8Array`\<`ArrayBufferLike`\> | Raw binary request body automatically encoded as Base64. | [broker.ts:69](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L69) |
| <a id="form"></a> `form?` | `Record`\<`string`, `string` \| `number` \| `boolean` \| `null` \| `undefined`\> \| `URLSearchParams` | Form payload serialized as `application/x-www-form-urlencoded`. | [broker.ts:64](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L64) |
| <a id="headers"></a> `headers?` | `Record`\<`string`, `string`\> | Key-value map of HTTP request headers. | [broker.ts:25](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L25) |
| <a id="json"></a> `json?` | `unknown` | JSON payload serialized into `body` with automatic `Content-Type: application/json`. | [broker.ts:59](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L59) |
| <a id="method"></a> `method?` | `string` | HTTP request method (e.g. `"GET"`, `"POST"`, `"PUT"`, `"HEAD"`). Defaults to `"GET"`. | [broker.ts:20](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L20) |
| <a id="params"></a> `params?` | `Record`\<`string`, `string` \| `number` \| `boolean` \| readonly (`string` \| `number` \| `boolean`)[] \| `null` \| `undefined`\> | URL query parameters appended to the request URL (`null` and `undefined` values are skipped). Array values repeat the same parameter key. | [broker.ts:51](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L51) |
| <a id="redirect"></a> `redirect?` | `"follow"` \| `"manual"` | Redirect handling mode. `"manual"` returns 3xx responses with `Location` / `Set-Cookie`. | [broker.ts:45](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L45) |
| <a id="responsetype"></a> `responseType?` | `"text"` \| `"base64"` | Response decoding mode. `"base64"` preserves binary payloads without UTF-8 decoding. | [broker.ts:74](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L74) |
| <a id="timeoutmillis"></a> `timeoutMillis?` | `number` | Request timeout in milliseconds. Host defaults to 15,000 ms if unspecified. | [broker.ts:40](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L40) |

[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / MockResponseInit

# Interface: MockResponseInit

Defined in: testing.ts:19

Mock HTTP response descriptor accepted by [createMockFetchResponse](../functions/createMockFetchResponse.md) and [createTestContext](../functions/createTestContext.md).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="body"></a> `body?` | `unknown` | String response body, or any JSON-serializable object/array. | testing.ts:25 |
| <a id="bodybase64"></a> `bodyBase64?` | `string` | Raw Base64-encoded binary response body. | testing.ts:27 |
| <a id="headers"></a> `headers?` | `Record`\<`string`, `string`\> | - | testing.ts:22 |
| <a id="setcookies"></a> `setCookies?` | `string`[] | - | testing.ts:23 |
| <a id="status"></a> `status?` | `number` | - | testing.ts:20 |
| <a id="statustext"></a> `statusText?` | `string` | - | testing.ts:21 |

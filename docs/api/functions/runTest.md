[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / runTest

# Function: runTest()

> **runTest**(`fn`): `Promise`\<[`ProviderTestResult`](../type-aliases/ProviderTestResult.md)\>

Defined in: utils.ts:232

Executes a `test()` health check while measuring latency and catching errors.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `fn` | () => `Promise`\<`string` \| \{ `error?`: `string`; `message`: `string`; `ok`: `boolean`; \}\> |

## Returns

`Promise`\<[`ProviderTestResult`](../type-aliases/ProviderTestResult.md)\>

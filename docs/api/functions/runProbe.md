[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / runProbe

# Function: runProbe()

> **runProbe**(`fn`): `Promise`\<[`ProviderStatusInfo`](../interfaces/ProviderStatusInfo.md)\>

Defined in: utils.ts:265

Executes a `probeStatus()` check while measuring latency and catching errors.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `fn` | () => `Promise`\<\{ `details?`: `Record`\<`string`, `string`\>; `message?`: `string`; `ok`: `boolean`; `status?`: `string`; \}\> |

## Returns

`Promise`\<[`ProviderStatusInfo`](../interfaces/ProviderStatusInfo.md)\>

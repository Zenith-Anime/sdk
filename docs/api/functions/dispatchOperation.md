[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / dispatchOperation

# Function: dispatchOperation()

> **dispatchOperation**(`operation`, `options?`): `Promise`\<[`DispatchResponse`](../interfaces/DispatchResponse.md)\>

Defined in: testing.ts:323

Dispatches a QuickJS worker operation through `handleZenithDispatch` with temporary host mocks.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `operation` | `Record`\<`string`, `unknown`\> |
| `options?` | [`TestContextOptions`](../interfaces/TestContextOptions.md) |

## Returns

`Promise`\<[`DispatchResponse`](../interfaces/DispatchResponse.md)\>

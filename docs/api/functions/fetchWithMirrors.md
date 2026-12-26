[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / fetchWithMirrors

# Function: fetchWithMirrors()

> **fetchWithMirrors**\<`T`\>(`mirrors`, `fn`, `optionsOrLogger?`): `Promise`\<\{ `mirror`: `string`; `result`: `T`; \}\>

Defined in: utils.ts:116

Runs `fn` against each mirror in order until one succeeds.

## Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type |
| ------ | ------ |
| `mirrors` | readonly `string`[] |
| `fn` | (`mirror`) => `Promise`\<`T`\> |
| `optionsOrLogger?` | [`FetchWithMirrorsOptions`](../interfaces/FetchWithMirrorsOptions.md) \| [`ProviderLogger`](../interfaces/ProviderLogger.md) |

## Returns

`Promise`\<\{ `mirror`: `string`; `result`: `T`; \}\>

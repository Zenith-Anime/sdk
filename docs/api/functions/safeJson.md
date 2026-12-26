[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / safeJson

# Function: safeJson()

> **safeJson**\<`T`\>(`res`): `Promise`\<`T` \| `null`\>

Defined in: utils.ts:163

Reads and parses JSON from a response-like object safely, returning `null` on empty/invalid JSON.

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-t"></a> `T` | `unknown` |

## Parameters

| Parameter | Type |
| ------ | ------ |
| `res` | \{ `text`(): `Promise`\<`string`\>; \} |
| `res.text` | () => `Promise`\<`string`\> |

## Returns

`Promise`\<`T` \| `null`\>

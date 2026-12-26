[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / safeJsonParse

# Function: safeJsonParse()

> **safeJsonParse**\<`T`\>(`raw`, `fallback?`): `T` \| `null`

Defined in: utils.ts:148

Parses a JSON string safely without throwing, returning `fallback` (or `null`) on invalid input.

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-t"></a> `T` | `unknown` |

## Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `raw` | `string` \| `null` \| `undefined` | `undefined` |
| `fallback?` | `T` \| `null` | `null` |

## Returns

`T` \| `null`

[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / extractBalancedJson

# Function: extractBalancedJson()

> **extractBalancedJson**\<`T`\>(`text`, `startIndex`): \{ `endIndex`: `number`; `value`: `T`; \} \| `null`

Defined in: utils.ts:729

Extracts and parses a balanced JSON object or array starting at `startIndex`,
properly ignoring braces/brackets inside string literals.

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-t"></a> `T` | `unknown` |

## Parameters

| Parameter | Type |
| ------ | ------ |
| `text` | `string` |
| `startIndex` | `number` |

## Returns

\{ `endIndex`: `number`; `value`: `T`; \} \| `null`

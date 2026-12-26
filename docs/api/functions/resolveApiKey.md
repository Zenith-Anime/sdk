[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / resolveApiKey

# Function: resolveApiKey()

> **resolveApiKey**(`context`, `options`): `Promise`\<\{ `isCustom`: `boolean`; `key`: `string`; `mode`: `string`; \}\>

Defined in: utils.ts:174

Resolves a built-in vs user-configured API key/token using standard provider settings.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) |
| `options` | \{ `builtinKey?`: `string`; `customModeValue?`: `string`; `modeKey?`: `string`; `settingKey`: `string`; \} |
| `options.builtinKey?` | `string` |
| `options.customModeValue?` | `string` |
| `options.modeKey?` | `string` |
| `options.settingKey` | `string` |

## Returns

`Promise`\<\{ `isCustom`: `boolean`; `key`: `string`; `mode`: `string`; \}\>

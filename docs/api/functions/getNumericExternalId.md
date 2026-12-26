[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / getNumericExternalId

# Function: getNumericExternalId()

> **getNumericExternalId**(`mediaRef`, `sourceOrSources`, `options?`): `number` \| `null`

Defined in: utils.ts:332

Extracts a positive integer external ID from a `MediaRef` across one or more priority sources.
Handles multi-segment prefixed IDs like `"shikimori:anime:52991"` and optional bare numeric `mediaRef.id`.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `mediaRef` | [`MediaRef`](../interfaces/MediaRef.md) \| `null` \| `undefined` |
| `sourceOrSources` | `string` \| readonly `string`[] |
| `options?` | \{ `allowBareId?`: `boolean`; \} |
| `options.allowBareId?` | `boolean` |

## Returns

`number` \| `null`

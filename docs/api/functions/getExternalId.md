[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / getExternalId

# Function: getExternalId()

> **getExternalId**(`mediaRef`, `sourceOrSources`): `string` \| `null`

Defined in: utils.ts:300

Reads an external catalog ID (e.g. `"shikimori"`, `"mal"`, `"anilist"`) from a `MediaRef`.
Accepts a single source name or a priority-ordered list of source names.
Checks `externalIds` case-insensitively, then falls back to `<source>:<id>` prefixes on `mediaRef.id`.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `mediaRef` | [`MediaRef`](../interfaces/MediaRef.md) \| `null` \| `undefined` |
| `sourceOrSources` | `string` \| readonly `string`[] |

## Returns

`string` \| `null`

[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / ProviderStatusInfo

# Interface: ProviderStatusInfo

Defined in: [models.ts:860](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L860)

Diagnostic status and latency probe info for a provider.

Rendered in Zenith provider settings and status badges.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="details"></a> `details?` | `Record`\<`string`, `string`\> | Key-value diagnostic details (e.g. active mirror URL, cache hits). | [models.ts:869](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L869) |
| <a id="isoperational"></a> `isOperational?` | `boolean` | Whether the provider is considered healthy and ready to handle queries. | [models.ts:879](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L879) |
| <a id="latencyms"></a> `latencyMs?` | `number` \| `null` | Round-trip network ping latency in milliseconds. | [models.ts:874](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L874) |
| <a id="message"></a> `message?` | `string` | Human-readable diagnostic status message. | [models.ts:884](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L884) |
| <a id="status"></a> `status?` | `string` | Operational status string (e.g. `"OK"`, `"WARNING"`, `"ERROR"`). | [models.ts:864](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L864) |
